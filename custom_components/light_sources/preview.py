"""One temporary brightness test per light, owned by its admin connection."""

import asyncio
from dataclasses import dataclass

from homeassistant.helpers.event import async_call_later


@dataclass
class Preview:
    owner: object
    original: object
    cancel_timer: object = None
    restored: asyncio.Event | None = None

    def observe(self, state):
        """Keep the original memory untouched until restoration reaches HA."""
        if not self.restored or state.state != self.original.state:
            return
        level = self.original.attributes.get("brightness")
        if (
            state.state == "off"
            or not level
            or abs((state.attributes.get("brightness") or 0) - level) <= 2
        ):
            self.restored.set()


async def restore(rt, uid, mem):
    session = mem.preview
    if not session:
        return
    session.cancel_timer()
    session.restored = asyncio.Event()
    try:
        state = rt.state(uid)
        if not state or state.state not in ("on", "off"):
            raise ValueError(
                "Light unavailable. Check the original setting before retrying."
            )
        if session.original.state == "off":
            await rt.call(state, "turn_off")
        else:
            attrs = session.original.attributes
            data = {}
            if level := attrs.get("brightness"):
                data["brightness"] = level
            mode = attrs.get("color_mode")
            color = {
                "color_temp": "color_temp_kelvin",
                "xy": "xy_color",
                "hs": "hs_color",
                "rgb": "rgb_color",
                "rgbw": "rgbw_color",
                "rgbww": "rgbww_color",
            }.get(mode)
            if color and attrs.get(color) is not None:
                data[color] = attrs[color]
            await rt.call(state, "turn_on", **data)
        # An unchanged level may produce no state_changed event.
        if current := rt.state(uid):
            session.observe(current)
        await asyncio.wait_for(session.restored.wait(), timeout=2)
    except TimeoutError as exc:
        raise ValueError(
            "The light did not confirm restoration. Check its state."
        ) from exc
    finally:
        mem.preview = None


async def test_level(rt, uid, owner, level=None, period=None):
    mem = rt.memory.get(uid)
    if not mem:
        raise ValueError("This light is no longer configured.")
    async with mem.lock:
        if mem.preview and mem.preview.owner is not owner:
            raise ValueError("Another administrator is testing this light.")
        if level is None:
            await restore(rt, uid, mem)
            return
        state = rt.state(uid)
        selected = next(
            (x for x in rt.settings["periods"] if x["name"] == period), None
        )
        light = rt.lookup(state.entity_id) if state else None
        if (
            not selected
            or not rt.active(light)
            or state.state not in ("on", "off")
            or mem.ramp
        ):
            raise ValueError(
                "Choose an available scheduled light and stop dimming first."
            )
        modes = state.attributes.get("supported_color_modes", [])
        if not set(modes) - {"onoff", "unknown"}:
            raise ValueError("This light does not support brightness.")
        if not mem.preview:
            if mem.correction:
                mem.correction.cancel()
            mem.preview = Preview(owner, state)
        else:
            mem.preview.cancel_timer()
        session = mem.preview

        async def expire(_):
            async with mem.lock:
                if mem.preview is session:
                    await restore(rt, uid, mem)

        session.cancel_timer = async_call_later(rt.hass, 60, expire)
        data = {"brightness": round(255 * level / 100)}
        if "color_temp" in modes:
            data["color_temp_kelvin"] = min(
                state.attributes.get("max_color_temp_kelvin", 6500),
                max(
                    state.attributes.get("min_color_temp_kelvin", 2000),
                    selected["kelvin"],
                ),
            )
        await rt.call(state, "turn_on", **data)
