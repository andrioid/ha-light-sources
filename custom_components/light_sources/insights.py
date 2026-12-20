"""Admin-only display data. Never return an automation's full configuration."""

from collections.abc import Mapping
from time import monotonic

from homeassistant.components import mqtt
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .routing import routes
from .settings import target


def display_percent(level):
    """Preserve sub-percent minimum brightness without displaying zero."""
    return round(level * 100 / 255, 1) if level < 3 else round(level * 100 / 255)


def area(hass, device_id=None, area_id=None):
    if (
        not area_id
        and device_id
        and (device := dr.async_get(hass).async_get(device_id))
    ):
        area_id = device.area_id
    if area_id and (room := ar.async_get(hass).async_get_area(area_id)):
        return room.name
    return ""


def action_map(device):
    return {
        action: key
        for key in device["keys"]
        for action in routes({"key": key, "behavior": "toggle"}, device["actions"])
    }


def conflict(config, device, topic, referenced=False):
    """Match literal triggers. A templated or broad trigger is never an exact match."""
    triggers = config.get("triggers", config.get("trigger", []))
    if isinstance(triggers, Mapping):
        triggers = [triggers]
    if not isinstance(triggers, list):
        return [], referenced
    actions = action_map(device)
    gestures = set()
    for trigger in triggers:
        if not isinstance(trigger, Mapping) or trigger.get("enabled") is False:
            continue
        kind = trigger.get("trigger", trigger.get("platform"))
        if kind == "mqtt" and trigger.get("topic") == topic:
            referenced = True
            gesture = (
                trigger.get("payload") if not trigger.get("value_template") else None
            )
        elif kind == "device" and trigger.get("device_id") == device["device_id"]:
            referenced = True
            gesture = (
                trigger.get("subtype") if trigger.get("type") == "action" else None
            )
        else:
            continue
        if isinstance(gesture, str) and gesture in actions:
            gestures.add(gesture)
    return sorted(gestures), referenced


def add_automations(hass, devices, base):
    # HA stores the substituted blueprint config on loaded automation entities.
    component = hass.data.get("automation")
    for d in devices:
        d["automations"] = []
        d["gestures"] = action_map(d)
    if not component or not hasattr(component, "entities"):
        return False
    for entity in component.entities:
        state = hass.states.get(entity.entity_id)
        config = getattr(entity, "raw_config", None)
        if not state or not isinstance(config, Mapping):
            continue
        references = getattr(entity, "referenced_devices", None) or ()
        for d in devices:
            gestures, related = conflict(
                config, d, f"{base}/{d['name']}/action", d["device_id"] in references
            )
            if related:
                d["automations"].append(
                    {
                        "name": state.name,
                        "enabled": state.state == "on",
                        "id": state.attributes.get("id"),
                        "entity": entity.entity_id,
                        "gestures": gestures,
                    }
                )
    return True


def details(hass, inv, devices, lights):
    runtime = inv["runtime"]
    now = dt_util.now()
    for device in devices:
        device["area"] = area(hass, device["device_id"])
    config = inv["settings"]
    managed = {x["id"]: x for x in config["lights"]}
    registry = er.async_get(hass)
    for info in lights:
        entity = registry.async_get(info["id"])
        info["area"] = area(hass, entity.device_id, entity.area_id)
        state = hass.states.get(info["entity"])
        info["state"] = state.state
        if (b := state.attributes.get("brightness")) and state.state == "on":
            info["level"] = display_percent(b)
        light = managed.get(info["id"])
        mem = runtime.memory.get(info["id"])
        if not light or not mem or not runtime.active(light) or not info["dim"]:
            continue
        start, level, kelvin, _ = target(config, light, now)
        info["period"] = next(
            p["name"] for p in config["periods"] if p["start"] == start
        )
        info["manual"] = mem.paused and state.state == "on"
        if (
            state.state == "off"
            and mem.period == start
            and mem.recall
            and mem.expires > monotonic()
        ):
            level = display_percent(mem.recall)
            info["recall"] = True
        info["target"] = level
        if info["color"]:
            info["kelvin"] = max(
                state.attributes.get("min_color_temp_kelvin", 2000),
                min(state.attributes.get("max_color_temp_kelvin", 6500), kelvin),
            )
    missing = {x["id"] for x in lights}
    for uid in managed.keys() - missing:
        if entity := registry.async_get(uid):
            lights.append(
                {
                    "id": uid,
                    "name": entity.name or entity.original_name or entity.entity_id,
                    "entity": entity.entity_id,
                    "area": area(hass, entity.device_id, entity.area_id),
                    "available": False,
                    "state": "unavailable",
                    "dim": False,
                    "color": False,
                }
            )
    return {
        "mqtt": mqtt.is_connected(hass)
        if mqtt.mqtt_config_entry_enabled(hass)
        else False,
        "automations": add_automations(hass, devices, runtime.entry.data["base_topic"]),
        "events": list(runtime.events),
    }
