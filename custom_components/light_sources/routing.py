"""Map logical keys to exact Zigbee2MQTT payloads."""


def routes(binding, actions):
    key = binding["key"]
    if key == "pair":
        return {
            k: v
            for k, v in {
                "on": "on",
                "off": "off",
                "brightness_move_up": "up",
                "brightness_move_down": "down",
                "brightness_stop": "stop",
            }.items()
            if k in actions and (k in ("on", "off") or "brightness_stop" in actions)
        }
    if key.isdigit():
        prefix = f"button_{key}_"
        result = {prefix + "single": binding["behavior"]}
        if all(a in actions or prefix + a in actions for a in ("hold", "release")):
            result.update({prefix + "hold": "alternate", prefix + "release": "stop"})
        return result
    return {key: binding["behavior"]}


def direction(action, level, previous):
    if level is None:
        return 1
    if action != "alternate":
        return 1 if action == "up" else -1
    if level > 255 * 0.95:
        return -1
    if level < 255 * 0.05:
        return 1
    return -previous
