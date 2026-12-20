"""Read the retained Zigbee2MQTT inventory without sending device commands."""

import json


def parse_devices(payload: str) -> list[dict]:
    devices = json.loads(payload)
    if not isinstance(devices, list):
        raise TypeError("Expected a device list")
    result = []
    for device in devices:
        if not isinstance(device, dict):
            continue
        name, ieee = device.get("friendly_name"), device.get("ieee_address")
        definition = device.get("definition")
        if not isinstance(definition, dict) or not all(
            isinstance(v, str) and v for v in (name, ieee)
        ):
            continue
        exposes = definition.get("exposes")
        if not isinstance(exposes, list):
            continue
        for feature in exposes:
            if (
                not isinstance(feature, dict)
                or feature.get("property") != "action"
                or feature.get("type") != "enum"
            ):
                continue
            values = feature.get("values")
            if (
                isinstance(values, list)
                and values
                and all(isinstance(v, str) for v in values)
            ):
                result.append(
                    {
                        "name": name,
                        "ieee": ieee,
                        "model": definition.get("model"),
                        "actions": values,
                    }
                )
                break
    return result


def dimmer_topics(payload, base):
    """Identify native move support without assuming support for arbitrary lights."""
    topics = {}
    for device in json.loads(payload):
        if not isinstance(device, dict):
            continue
        model = device.get("definition")
        name = device.get("friendly_name")
        ieee = device.get("ieee_address")
        if (
            not isinstance(model, dict)
            or not isinstance(ieee, str)
            or not isinstance(name, str)
            or any(c in name for c in "+#\0")
        ):
            continue
        if model.get("model") in ("GL-SD-003P", "98425034", "GL-LB-001P"):
            topics["zigbee2mqtt_" + ieee] = f"{base}/{name}/set"
    return topics
