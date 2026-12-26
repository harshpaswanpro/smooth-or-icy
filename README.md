# Smooth or icy

> **Where does ice cream turn icy on its way to you?** Not in the hot delivery van. The quiet weeks in the shop freezer use up 67% of its smooth life, the van 4%.

Fresh ice cream has very small ice crystals. Every time it gets a little warmer, small crystals melt and freeze again onto the big ones, and they never get small again. At about 0.05 mm your tongue feels them. So which stop between the factory and the customer does the damage?

**[Find the culprit](https://harshpaswanpro.github.io/smooth-or-icy/)**

[![Inside ice cream: blue ice crystals, pale air bubbles and golden drops of fat](assets/inside.jpg)](https://harshpaswanpro.github.io/smooth-or-icy/)

**Play three cases.** You stand inside a scoop of ice cream. Read the trip of a tub, choose the guilty stop, and watch the crystals grow. Then choose one change for 120 shops.

## Why I made it

In December 2026 I read that [an Indian ice cream maker raised money for more factory capacity and a stronger cold chain](https://yourstory.com/2026/12/ice-cream-brand-hocco-raises-rs-460-cr-belgian-investment-firm-sofina). I wondered which link of a cold chain deserves the money first. I do not know the temperatures or trips of any real company.

## What it found

Average of 40 simulated seasons, 2,400 tubs for 120 shops in each:

![Smooth life used on each leg, and icy tubs after each change](assets/legs.png)

| Change | Tubs that are icy when they are sold |
|---|---|
| As it is | 31 of 100 |
| Trucks and vans 5 degrees colder | 28 |
| Repair the 20 warmest of 120 shop freezers | 18 |
| Half the stock in the shop, delivered twice as often | 7 |

- **The hottest place is not the worst place.** The van is warm for hours, the shop freezer is slightly warm for weeks.
- **Colder trucks hardly help.** They protect a part of the trip that uses very little of the life.
- **A good freezer does not save a tub that waits too long.** In one of the three cases the shop is at −19 °C, but the tub stays for 38 days.

Delivering twice as often means more trips. I did not put a price on them, so the best choice for a real company could be a mix with repairs.

## How it works

- The shelf life is real: a taste panel called ice cream icy after about 40 weeks at −25 °C, 10 weeks at −20 °C and 1 week at −10 °C (Labuza and Fu, [quoted here with other studies](https://heptagon-piano-hbww.squarespace.com/blog/long-ice-cream-last-freezer)). `src/tub/model.py` draws straight lines between these points on a log scale.
- Every stop uses up a share of that life: its days divided by the days the ice cream would last at that temperature. The shares add up, and at 100% the tub is icy.
- The shop freezer swings by 3 degrees a day and has power cuts. A swing is worse than its average, because warm hours count more than cold hours save.
- `web/` runs the same model in the browser. A test checks that it matches Python.

```
pip install -e ".[dev]"
python -m tub         # writes reports/, assets/legs.png and web/data.json
pytest -q
npm install && npm run build
```

## Limits

Only the shelf life row is measured, by others and for one kind of recipe. Stabilisers change it a lot. All trips, temperatures and shops are my guesses (`config.yml`), and the freezer at home is left out. A first real check would be cheap: freeze small temperature loggers into 20 tubs and read them in the shop.

A practice project by Harsh Paswan. Not connected to any company.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
