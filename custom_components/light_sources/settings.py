"""Portable panel configuration. Store only registry references and user choices."""

from datetime import datetime

import voluptuous as vol
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

DEFAULTS = {
    "enabled": True,
    "periods": [
        {"name": name, "start": start, "brightness": level, "kelvin": kelvin}
        for name, start, level, kelvin in [
            ("Morgen", "06:00", 60, 2700),
            ("Dag", "09:00", 100, 3500),
            ("Aften", "18:00", 70, 2400),
            ("Nat", "22:00", 10, 2020),
        ]
    ],
    "lights": [],
}
TEXT = vol.All(str, vol.Length(min=1, max=128))
LEVEL = vol.All(int, vol.Range(min=1, max=100))
SCHEMA = vol.Schema(
    {
        "enabled": bool,
        "periods": vol.All(
            [
                {
                    "name": TEXT,
                    "start": vol.Match(r"^(?:[01]\d|2[0-3]):[0-5]\d$"),
                    "brightness": LEVEL,
                    "kelvin": vol.All(int, vol.Range(min=2020, max=6329)),
                }
            ],
            vol.Length(min=1),
        ),
        "lights": [
            {
                "id": TEXT,
                "enabled": bool,
                "overrides": {vol.Optional(TEXT): LEVEL},
                "buttons": [
                    {
                        "device_id": TEXT,
                        "ieee": TEXT,
                        "key": TEXT,
                        "behavior": vol.In(["toggle", "on", "off"]),
                    }
                ],
            }
        ],
    },
    required=True,
)


def keys(device):
    actions = set(device["actions"])
    match device["model"]:
        case "QUAD-ZIG-SW":
            return [
                str(i)
                for i in range(1, 5)
                if "single" in actions or f"button_{i}_single" in actions
            ]
        case "E2001/E2002/E2313" | "E2001/E2002":
            return ["pair"] if {"on", "off"} <= actions else []
        case "SNZB-01P":
            return [k for k in ("single", "double", "long") if k in actions]
    return []


def controllers(hass, inventory):
    registry = dr.async_get(hass)
    result = []
    for device in inventory["controllers"]:
        matches = registry.async_get_devices(
            identifiers={("mqtt", "zigbee2mqtt_" + device["ieee"])}
        )
        if len(matches) == 1 and (available := keys(device)):
            result.append({**device, "device_id": matches[0].id, "keys": available})
    return result


def lights(hass):
    result = []
    registry = er.async_get(hass)
    for state in hass.states.async_all("light"):
        entry = registry.async_get(state.entity_id)
        if entry and not entry.disabled:
            modes = state.attributes.get("supported_color_modes", [])
            result.append(
                {
                    "id": entry.id,
                    "entity": state.entity_id,
                    "name": state.name,
                    "dim": bool(set(modes) - {"onoff", "unknown"}),
                    "color": "color_temp" in modes,
                    "available": state.state in ("on", "off"),
                }
            )
    return result


def minutes(period):
    h, m = period["start"].split(":")
    return int(h) * 60 + int(m)


def validate(settings, existing, available, devices):
    periods = settings["periods"]
    names = {p["name"] for p in periods}
    if len(names) != len(periods) or any(not name.strip() for name in names):
        raise ValueError("Choose distinct period names.")
    periods.sort(key=minutes)
    for i, p in enumerate(periods):
        if len(periods) > 1 and (minutes(p) - minutes(periods[i - 1])) % 1440 < 15:
            raise ValueError("Allow 15 minutes between period starts.")
    previous = {l["id"]: l for l in existing["lights"]}
    seen = set()
    used = {}
    for light in settings["lights"]:
        uid = light["id"]
        info = next((x for x in available if x["id"] == uid), None)
        if uid in seen or (not info and uid not in previous):
            raise ValueError("Choose a registered light that isn't already managed.")
        seen.add(uid)
        if set(light["overrides"]) - names:
            raise ValueError("Unknown period in brightness settings.")
        if (
            info
            and info["available"]
            and not info["dim"]
            and (light["enabled"] or light["overrides"])
        ):
            raise ValueError("On/off lights cannot use day periods.")
        for b in light["buttons"]:
            device = next(
                (
                    d
                    for d in devices
                    if d["device_id"] == b["device_id"] and d["ieee"] == b["ieee"]
                ),
                None,
            )
            if (not device or b["key"] not in device["keys"]) and b not in previous.get(
                uid, {}
            ).get("buttons", []):
                raise ValueError(
                    "Controller or gesture unavailable. Refresh and retry."
                )
            key = (b["ieee"], b["key"])
            if key in used:
                raise ValueError(f"Already assigned to {used[key]}.")
            used[key] = info["name"] if info else uid


def target(settings, light, now: datetime):
    """Return period identity, interpolated brightness %, kelvin and fade progress."""
    periods = settings["periods"]
    minute = now.hour * 60 + now.minute + now.second / 60
    i = next(
        (j for j in reversed(range(len(periods))) if minutes(periods[j]) <= minute),
        len(periods) - 1,
    )
    cur = periods[i]
    prev = periods[i - 1]
    progress = min(1, ((minute - minutes(cur)) % 1440) / 15)

    def level(p):
        return light["overrides"].get(p["name"], p["brightness"])

    def blend(a, b):
        return round(a + (b - a) * progress)

    return (
        cur["start"],
        blend(level(prev), level(cur)),
        blend(prev["kelvin"], cur["kelvin"]),
        progress,
    )
