"""How much of its smooth life a tub of ice cream uses up on every leg of its way."""

import math

LEGS = ["store", "truck", "city", "van", "shop", "ride"]
RULES = ["now", "cold", "often", "repair"]  # nothing, colder trucks and vans, half the days in the shop, repair the warmest freezers
MASK = 0xFFFFFFFF


class Luck:
    """The same small random generator as in web/model.js."""

    def __init__(self, seed):
        self.s = seed * 2654435761 & MASK

    def u(self):
        self.s = self.s + 0x6D2B79F5 & MASK
        t = self.s
        t = (t ^ t >> 15) * (t | 1) & MASK
        t = (t ^ t + ((t ^ t >> 7) * (t | 61) & MASK)) & MASK
        return ((t ^ t >> 14) & MASK) / 4294967296

    def n(self):
        a, b = self.u(), self.u()
        return math.sqrt(-2 * math.log(1 - a)) * math.cos(2 * math.pi * b)


def days(c, temp):
    """Days until ice cream is icy at a steady temperature. Straight lines on a log scale, also beyond the ends."""
    t, w = c["life"]["temp"], c["life"]["weeks"]
    i = 0 if temp < t[1] else 1
    a = (temp - t[i]) / (t[i + 1] - t[i])
    return 7 * math.exp(math.log(w[i]) + a * (math.log(w[i + 1]) - math.log(w[i])))


def used(c, leg, temp, time, cuts=0.0):
    """Share of the smooth life that one leg uses up."""
    if leg != "shop":
        return time / days(c, temp)
    day = sum(1 / days(c, temp + c["swing"] * math.sin(2 * math.pi * (k + 0.5) / 12)) for k in range(12)) / 12
    cold = min(time, cuts * 3 / 24)
    return (time - cold) * day + cold / days(c, -8)


def freezers(c, seed):
    r, (mean, sd) = Luck(seed), c["legs"]["shop"]["temp"]
    return [min(-11.0, mean + sd * r.n()) for _ in range(c["shops"])]


def tub(c, seed, freezer, rule="now"):
    r, out = Luck(seed), {}
    for leg in LEGS:
        q = c["legs"][leg]
        temp = freezer if leg == "shop" else q["temp"][0] + q["temp"][1] * r.n()
        time = q["days"][0] * math.exp(q["days"][1] * r.n() - q["days"][1] ** 2 / 2)
        cuts = 0.0
        if rule == "cold" and leg in ("truck", "van"):
            temp -= c["colder"]
        if leg == "shop":
            if rule == "often":
                time /= 2
            cuts = c["cuts"] * time / 7 * 2 * r.u()
        out[leg] = {"temp": temp, "days": time, "cuts": cuts, "used": used(c, leg, temp, time, cuts)}
    return out


def crystal(c, share):
    """Mean ice crystal in micrometres. Its cube grows steadily while the life is used up."""
    a, b = c["size"]
    return (a**3 + share * (b**3 - a**3)) ** (1 / 3)


def season(c, seed, rule):
    f = freezers(c, seed)
    if rule == "repair":
        for i in sorted(range(len(f)), key=lambda i: -f[i])[: c["fixed"]]:
            f[i] = min(f[i], c["repaired"])
    legs, icy, n = dict.fromkeys(LEGS, 0.0), 0, 0
    for i, temp in enumerate(f):
        for k in range(c["tubs"]):
            t = tub(c, seed * 100000 + i * 100 + k, temp, rule)
            n += 1
            for leg in LEGS:
                legs[leg] += t[leg]["used"]
            icy += sum(q["used"] for q in t.values()) > 1
    return {"icy": 100 * icy / n, "legs": {k: 100 * v / n for k, v in legs.items()}}


def average(c, rule, seeds):
    got = [season(c, s, rule) for s in seeds]
    return {"icy": sum(g["icy"] for g in got) / len(got), "legs": {k: sum(g["legs"][k] for g in got) / len(got) for k in LEGS}}
