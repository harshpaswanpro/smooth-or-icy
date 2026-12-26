import json
import subprocess
from pathlib import Path

import pytest
import yaml

from tub.model import LEGS, RULES, average, crystal, days, freezers, tub, used

ROOT = Path(__file__).resolve().parents[1]
C = yaml.safe_load((ROOT / "config.yml").read_text())
R = {r: average(C, r, range(1, 9)) for r in RULES}


def test_the_published_shelf_life_is_read_correctly():
    assert [round(days(C, t) / 7) for t in (-25, -20, -10)] == [40, 10, 1]


def test_a_measured_warm_test_fits_the_curve():
    # Donhowe: five days at -5 degrees made the crystals very coarse, far above 50 micrometres
    assert crystal(C, 5 / days(C, -5)) > 60


def test_the_shop_freezer_does_most_of_the_damage():
    legs = R["now"]["legs"]
    assert legs["shop"] > 0.6 * sum(legs.values())
    assert legs["van"] < 0.06 * sum(legs.values())


def test_colder_trucks_hardly_help():
    assert R["now"]["icy"] - R["cold"]["icy"] < 6


def test_fewer_days_in_the_shop_help_most():
    assert min(R, key=lambda r: R[r]["icy"]) == "often"
    assert R["often"]["icy"] < 0.4 * R["now"]["icy"]


def test_a_swinging_freezer_is_worse_than_a_steady_one():
    assert used(C, "shop", -17, 10) > used({**C, "swing": 0}, "shop", -17, 10)


def test_crystals_reach_the_limit_when_the_life_is_used_up():
    assert crystal(C, 0) == pytest.approx(25) and crystal(C, 1) == pytest.approx(50)


def test_web_page_gives_the_same_tubs():
    js = """import{tub,freezers,crystal,RULES,LEGS}from'./web/model.js';const c=JSON.parse(process.argv[1]);
    console.log(JSON.stringify([4,91].map(s=>({f:freezers(c,s),t:RULES.map(r=>{const t=tub(c,s,-15.5,r);return LEGS.flatMap(l=>[t[l].temp,t[l].days,t[l].used])}),c:crystal(c,.6)}))))"""
    got = json.loads(subprocess.run(["node", "--input-type=module", "-e", js, json.dumps(C)], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    for s, g in zip((4, 91), got):
        assert g["f"] == pytest.approx(freezers(C, s))
        for r, row in zip(RULES, g["t"]):
            t = tub(C, s, -15.5, r)
            assert row == pytest.approx([t[k][q] for k in LEGS for q in ("temp", "days", "used")])
        assert g["c"] == pytest.approx(crystal(C, 0.6))
