"""Clock and gesture contracts independent of the lab timezone."""

from copy import deepcopy
from datetime import datetime

import pytest

from custom_components.light_sources.routing import direction, routes
from custom_components.light_sources.settings import DEFAULTS, SCHEMA, target, validate


@pytest.mark.parametrize(
    ("clock", "brightness", "kelvin"),
    [
        ("00:01", 10, 2020),
        ("05:59", 10, 2020),
        ("06:15", 60, 2700),
        ("09:15", 100, 3500),
        ("21:59", 70, 2400),
        ("22:00", 70, 2400),
        ("22:05", 50, 2273),
        ("22:10", 30, 2147),
        ("22:15", 10, 2020),
    ],
)
def test_clock(clock, brightness, kelvin):
    assert target(
        DEFAULTS, {"overrides": {}}, datetime.fromisoformat("2026-12-20T" + clock)
    )[1:3] == (brightness, kelvin)


def test_overrides_across_midnight():
    settings = deepcopy(DEFAULTS)
    settings["periods"][-1]["start"] = "23:55"
    light = {"overrides": {"Aften": 80, "Nat": 20}}
    assert target(settings, light, datetime(2026, 1, 1, 0, 5))[1] == 40


@pytest.mark.parametrize(
    ("level", "previous", "expected"),
    [(None, 1, 1), (255, -1, -1), (10, 1, 1), (128, 1, -1), (128, -1, 1)],
)
def test_direction(level, previous, expected):
    assert direction("alternate", level, previous) == expected
    assert direction("up", level, previous) == 1
    assert direction("down", level, previous) == (-1 if level else 1)


def test_reserved_actions():
    fuga = routes(
        {"key": "1", "behavior": "toggle"}, ["single", "double", "hold", "release"]
    )
    assert fuga == {
        "button_1_single": "toggle",
        "button_1_hold": "alternate",
        "button_1_release": "stop",
    }
    assert routes({"key": "long", "behavior": "on"}, ["single", "long"]) == {
        "long": "on"
    }
    remote = routes(
        {"key": "pair"},
        [
            "on",
            "off",
            "brightness_move_up",
            "brightness_move_down",
            "brightness_stop",
            "arrow_left_click",
        ],
    )
    assert remote == {
        "on": "on",
        "off": "off",
        "brightness_move_up": "up",
        "brightness_move_down": "down",
        "brightness_stop": "stop",
    }


def test_unique_and_valid_keys():
    devices = [{"ieee": "a", "device_id": "test", "keys": ["1", "2"]}]
    lights = [
        {"id": name, "name": name, "dim": True, "available": True}
        for name in ("Kitchen", "Hall")
    ]
    button = {"ieee": "a", "device_id": "test", "key": "1", "behavior": "toggle"}
    settings = SCHEMA(
        {
            **DEFAULTS,
            "lights": [
                {
                    "id": x["id"],
                    "buttons": [button.copy()],
                    "enabled": True,
                    "overrides": {"Nat": 5},
                }
                for x in lights
            ],
        }
    )
    with pytest.raises(ValueError, match="Kitchen"):
        validate(settings, DEFAULTS, lights, devices)
    second = settings["lights"][1]["buttons"][0]
    second["key"] = "double"
    with pytest.raises(ValueError, match="gesture"):
        validate(settings, DEFAULTS, lights, devices)
    second["key"] = "2"
    validate(settings, DEFAULTS, lights, devices)
