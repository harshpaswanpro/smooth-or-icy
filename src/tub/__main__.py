"""python -m tub : writes reports/, assets/legs.png and web/data.json"""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import yaml

from .model import LEGS, RULES, average, freezers, tub

ROOT = Path(__file__).resolve().parents[2]
NAMES = {"now": "As it is", "cold": "Trucks and vans 5 degrees colder", "often": "Half the stock, twice as often", "repair": "Repair the 20 warmest freezers"}
CASES = [(339, 99), (5060, 20), (24, 24)]


def main() -> None:
    c = yaml.safe_load((ROOT / "config.yml").read_text())
    table = {r: average(c, r, range(1, 41)) for r in RULES}
    for r in RULES:
        print(f"{NAMES[r]:34} icy {table[r]['icy']:.1f}%", {k: round(v, 1) for k, v in table[r]["legs"].items()})
    f = freezers(c, 1)
    cases = [{"seed": s, "legs": tub(c, s, f[i])} for s, i in CASES]
    (ROOT / "reports/results.json").write_text(json.dumps(table, indent=1))
    (ROOT / "web/data.json").write_text(json.dumps({"config": c, "table": table, "cases": cases}))
    fig, (a, b) = plt.subplots(1, 2, figsize=(9.6, 4.0), gridspec_kw={"width_ratios": [1.25, 1]})
    legs = table["now"]["legs"]
    col = ["#8fb8d8"] * 4 + ["#e2557b", "#8fb8d8"]
    a.barh([c["legs"][k]["name"] for k in LEGS][::-1], [legs[k] for k in LEGS][::-1], color=col[::-1])
    for i, k in enumerate(LEGS[::-1]):
        a.text(legs[k] + 1, i, f"{legs[k]:.0f}%", va="center")
    a.set_title("Smooth life used on each leg, average tub", loc="left", fontsize=11)
    b.barh([NAMES[r] for r in RULES][::-1], [table[r]["icy"] for r in RULES][::-1], color=["#5b4a9c"] * 3 + ["#9aa0a6"])
    for i, r in enumerate(RULES[::-1]):
        b.text(table[r]["icy"] + 0.5, i, f"{table[r]['icy']:.0f}%", va="center")
    b.set_title("Tubs that are icy when they are sold", loc="left", fontsize=11)
    for x in (a, b):
        x.spines[["top", "right", "bottom"]].set_visible(False)
        x.set_xticks([])
    fig.tight_layout()
    fig.savefig(ROOT / "assets/legs.png", dpi=130)


if __name__ == "__main__":
    main()
