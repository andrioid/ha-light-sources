"""Entry-local MQTT routing, ramps and schedule. No brightness history on disk."""

import asyncio
import json
from collections import deque
from dataclasses import dataclass, field
from datetime import timedelta
from time import monotonic

from homeassistant.components import mqtt
from homeassistant.const import EVENT_CALL_SERVICE, EVENT_STATE_CHANGED
from homeassistant.core import Context, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import target as targets
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .insights import action_map
from .preview import Preview, restore
from .routing import direction, routes
from .settings import keys, target


@dataclass
class Memory:
    preview: Preview | None = None
    period: str = ""
    paused: bool = False
    manual: int | None = None
    recall: int | None = None
    expires: float = 0
    expected: int | None = None
    until: float = 0
    explicit: float = 0
    previous: int = 1
    ramp: asyncio.Task | None = None
    source: tuple | None = None
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    fade_from: tuple | None = None
    last_sent: tuple | None = None
    correction: asyncio.Task | None = None

    def reset(self):
        self.manual = self.recall = self.fade_from = self.last_sent = None
        self.expected = None
        self.paused = False
        self.expires = 0
        self.explicit = 0
        if self.correction:
            self.correction.cancel()

    def interrupt(self):
        self.paused = True
        self.expected = None
        if self.correction:
            self.correction.cancel()


def dimmable(state):
    return bool(
        set(state.attributes.get("supported_color_modes", [])) - {"onoff", "unknown"}
    )


class Runtime:
    def __init__(self, hass, entry, inventory):
        self.hass = hass
        self.entry = entry
        self.inventory = inventory
        self.subs = {}
        self.handlers = {}
        self.sources = {}
        self.events = deque(maxlen=20)
        self.sequence = 0
        self.memory = {}
        self.sync_lock = asyncio.Lock()
        self.closed = False
        self.own = {}
        self.remove = [
            hass.bus.async_listen(EVENT_STATE_CHANGED, self.changed),
            hass.bus.async_listen(EVENT_CALL_SERVICE, self.service),
            async_track_time_change(hass, self.tick, second=[0, 10, 20, 30, 40, 50]),
        ]

    @property
    def settings(self):
        return self.inventory["settings"]

    def task(self, coro):
        return self.hass.async_create_task(coro)

    def state(self, uid):
        entity = er.async_get(self.hass).async_get(uid)
        return self.hass.states.get(entity.entity_id) if entity else None

    def active(self, light):
        return bool(light and self.settings["enabled"] and light["enabled"])

    def lookup(self, entity_id):
        entry = er.async_get(self.hass).async_get(entity_id)
        if entry and entry.id in self.memory:
            return next(
                (x for x in self.settings["lights"] if x["id"] == entry.id), None
            )
        return None

    async def close(self):
        self.closed = True
        async with self.sync_lock:
            for undo in self.subs.values():
                undo()
            self.subs.clear()
            for uid, mem in self.memory.items():
                if mem.preview:
                    await asyncio.gather(
                        restore(self, uid, mem), return_exceptions=True
                    )
                mem.reset()
                await self.stop(mem)
            self.memory.clear()
        for undo in self.remove:
            undo()

    async def configure(self, old=None):
        """Keep running fades and manual overrides when only bindings change."""
        previous = {l["id"]: l for l in old["lights"]} if old else {}
        current = {l["id"]: l for l in self.settings["lights"]}
        for uid, mem in list(self.memory.items()):
            if (
                uid not in current
                or previous.get(uid, {}).get("buttons") != current[uid]["buttons"]
            ):
                await self.stop(mem)
            if uid not in current:
                mem.reset()
                self.memory.pop(uid)
        for uid, light in current.items():
            mem = self.memory.setdefault(uid, Memory())
            before = previous.get(uid, {})
            # Editing a period or binding must never end an active manual override.
            if (
                old
                and (
                    mem.paused
                    or (mem.recall and old["periods"] == self.settings["periods"])
                )
                and self.active(light)
                and before.get("enabled")
                and old["enabled"]
            ):
                continue
            if (
                not old
                or old["enabled"] != self.settings["enabled"]
                or old["periods"] != self.settings["periods"]
                or before.get("enabled") != light["enabled"]
            ):
                mem.reset()
                mem.period = ""
        await self.sync()
        await self.tick(dt_util.now())

    async def sync(self):
        async with self.sync_lock:
            if self.closed:
                return
            devices = {d["ieee"]: d for d in self.inventory["controllers"]}
            handlers = {}
            self.sources = {}
            for device in devices.values():
                available = keys(device)
                if available and not any(c in device["name"] for c in "#+\0"):
                    topic = f"{self.entry.data['base_topic']}/{device['name']}/action"
                    self.sources[topic] = (
                        device,
                        action_map({**device, "keys": available}),
                    )
            for light in self.settings["lights"]:
                for b in light["buttons"]:
                    d = devices.get(b["ieee"])
                    if (
                        not d
                        or b["key"] not in keys(d)
                        or any(c in d["name"] for c in "#+\0")
                    ):
                        continue
                    topic = f"{self.entry.data['base_topic']}/{d['name']}/action"
                    for payload, action in routes(b, d["actions"]).items():
                        handlers[topic, payload] = (
                            light["id"],
                            (b["ieee"], b["key"]),
                            action,
                        )
            self.handlers = handlers
            wanted = set(self.sources)
            for topic in self.subs.keys() - wanted:
                self.subs.pop(topic)()
            for topic in wanted - self.subs.keys():
                self.subs[topic] = await mqtt.async_subscribe(
                    self.hass, topic, self.message
                )

    @callback
    def message(self, msg):
        if self.closed or msg.retain or not msg.payload:
            return
        if msg.topic not in self.sources:
            return
        d, actions = self.sources[msg.topic]
        route = self.handlers.get((msg.topic, msg.payload))
        self.sequence += 1
        event = {
            "seq": self.sequence,
            "time": dt_util.now().strftime("%H:%M:%S"),
            "controller": d["name"],
            "ieee": d["ieee"],
            "key": actions.get(msg.payload),
            "gesture": msg.payload[:100],
            "result": "Unassigned",
        }
        self.events.appendleft(event)
        if route:
            event["result"] = "Pending"
            self.task(self.record(route, event))

    async def record(self, route, event):
        uid, source, action = route
        state = self.state(uid)
        if not state or state.state not in ("on", "off"):
            event["result"] = "Light unavailable"
            return
        if action in ("alternate", "up", "down", "stop") and not dimmable(state):
            event["result"] = "On/off only"
            return
        try:
            await self.dispatch(uid, source, action)
        except Exception:
            event["result"] = "Command failed"
            raise
        if action == "toggle":
            action = "off" if state.state == "on" else "on"
        if action in ("alternate", "up", "down") and uid in self.memory:
            action = "brighten" if self.memory[uid].previous > 0 else "dim"
        event["result"] = f"{state.name} · {action}"

    async def resume(self, uid):
        mem = self.memory.get(uid)
        state = self.state(uid)
        if (
            not mem
            or mem.preview
            or not state
            or state.state != "on"
            or not self.active(self.lookup(state.entity_id))
        ):
            raise ValueError("This light cannot resume its schedule right now.")
        async with mem.lock:
            await self.stop(mem)
            mem.reset()
            mem.period = ""
            data = self.turn_on_data(self.lookup(state.entity_id), mem, state)
            await self.apply(uid, mem, data)

    async def dispatch(self, uid, source, action):
        mem = self.memory.get(uid)
        if not mem:
            return
        async with mem.lock:
            if self.closed or self.memory.get(uid) is not mem:
                return
            if mem.preview:
                await restore(self, uid, mem)
            if action == "stop":
                if mem.source == source:
                    await self.stop(mem)
                return
            state = self.state(uid)
            if not state or state.state not in ("on", "off"):
                return
            light = self.lookup(state.entity_id)
            if not light or not any(
                (b["ieee"], b["key"]) == source for b in light["buttons"]
            ):
                return
            on = state.state == "on"
            if action in ("on", "off", "toggle"):
                await self.stop(mem)
                if action == "off" or (action == "toggle" and on):
                    await self.call(state, "turn_off")
                elif not on:
                    data = {}
                    if self.active(light) and dimmable(state):
                        data = self.turn_on_data(light, mem, state)
                    await self.call(state, "turn_on", **data)
                return
            if not dimmable(state) or (mem.ramp and mem.source == source):
                return
            await self.stop(mem)
            level = state.attributes.get("brightness", 128) if on else None
            sign = direction(action, level, mem.previous)
            mem.previous = sign
            mem.interrupt()
            mem.source = source
            mem.ramp = self.hass.async_create_background_task(
                self.ramp(uid, mem, sign, on), "Light Sources ramp"
            )

    async def stop(self, mem):
        if task := mem.ramp:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
            mem.ramp = mem.source = None

    def native_topic(self, state):
        entity = er.async_get(self.hass).async_get(state.entity_id)
        if (
            entity
            and entity.device_id
            and (device := dr.async_get(self.hass).async_get(entity.device_id))
        ):
            for domain, identifier in device.identifiers:
                if domain == "mqtt" and identifier in self.inventory["dimmers"]:
                    return self.inventory["dimmers"][identifier]
        return None

    async def ramp(self, uid, mem, sign, on):
        state = self.state(uid)
        topic = self.native_topic(state)
        try:
            async with asyncio.timeout(10):
                if not on:
                    await self.call(state, "turn_on", brightness=1)
                    mem.manual = 1
                if topic:
                    key = "brightness_move" if on else "brightness_move_onoff"
                    await mqtt.async_publish(
                        self.hass, topic, json.dumps({key: sign * 32})
                    )
                    await asyncio.sleep(10)
                else:
                    start = monotonic()
                    initial = (state.attributes.get("brightness") or 128) if on else 1
                    while True:
                        await asyncio.sleep(0.2)
                        level = max(
                            1,
                            min(
                                255,
                                round(initial + sign * 31.75 * (monotonic() - start)),
                            ),
                        )
                        await self.call(state, "turn_on", brightness=level)
                        mem.manual = level
                        if level in (1, 255):
                            break
        except TimeoutError:
            pass
        finally:
            mem.ramp = mem.source = None
            if topic:
                await mqtt.async_publish(self.hass, topic, '{"brightness_move":"stop"}')

    async def call(self, state, service, **data):
        context = Context()
        self.own[context.id] = monotonic() + 10
        await self.hass.services.async_call(
            "light",
            service,
            {"entity_id": state.entity_id, **data},
            blocking=True,
            context=context,
        )

    def desired(self, light, mem, state, now, *, joining=False):
        period, percent, kelvin, fraction = target(self.settings, light, now)
        if mem.period != period:
            boundary = bool(mem.period)
            if mem.paused and state.state == "on" and not joining:
                mem.period = period
                mem.fade_from = None
            else:
                mem.reset()
            mem.period = period
            if (
                boundary
                and not mem.paused
                and not joining
                and state.state == "on"
                and fraction < 1
            ):
                mem.fade_from = (
                    state.attributes.get("brightness"),
                    state.attributes.get("color_temp_kelvin"),
                )
        level = round(percent * 255 / 100)
        if mem.fade_from and fraction < 1:
            end = target(
                self.settings,
                light,
                now + timedelta(minutes=15 * (1 - fraction), seconds=0.1),
            )
            old, temp = mem.fade_from
            if old:
                level = round(old + (end[1] * 2.55 - old) * fraction)
            if temp:
                kelvin = round(temp + (end[2] - temp) * fraction)
        data = {"brightness": level}
        if "color_temp" in state.attributes.get("supported_color_modes", []):
            data["color_temp_kelvin"] = min(
                state.attributes.get("max_color_temp_kelvin", 6500),
                max(state.attributes.get("min_color_temp_kelvin", 2000), kelvin),
            )
        return data, fraction

    def turn_on_data(self, light, mem, state):
        data, _ = self.desired(light, mem, state, dt_util.now(), joining=True)
        if mem.recall and monotonic() < mem.expires:
            data["brightness"] = mem.recall
            mem.paused = True
        mem.expected = data["brightness"]
        mem.until = monotonic() + 4
        return data

    async def tick(self, now):
        if self.closed:
            return
        self.own = {k: v for k, v in self.own.items() if v > monotonic()}
        for light in self.settings["lights"]:
            uid = light["id"]
            mem = self.memory.get(uid)
            state = self.state(uid)
            if (
                not mem
                or mem.preview
                or not self.active(light)
                or not state
                or not dimmable(state)
            ):
                continue
            before = mem.period
            data, fraction = self.desired(light, mem, state, now)
            if state.state != "on" or mem.paused or mem.ramp:
                continue
            if before == mem.period and fraction >= 1 and mem.last_sent is None:
                continue
            values = tuple(data.values())
            if mem.last_sent != values:
                mem.expected = data["brightness"]
                mem.until = monotonic() + 4
                self.task(self.apply(uid, mem, data))
            mem.last_sent = values if fraction < 1 else None
            if fraction >= 1:
                mem.fade_from = None

    async def apply(self, uid, mem, data):
        state = self.state(uid)
        if (
            not self.closed
            and not mem.preview
            and self.memory.get(uid) is mem
            and state
            and state.state == "on"
            and mem.expected == data["brightness"]
            and self.active(self.lookup(state.entity_id))
        ):
            await self.call(state, "turn_on", **data)

    @callback
    def service(self, event):
        e = event.data
        if (
            event.context.id in self.own
            or e["domain"] != "light"
            or e["service"] not in ("turn_on", "toggle")
        ):
            return
        data = e["service_data"]
        if not any(k.startswith("brightness") for k in data):
            return
        refs = targets.async_extract_referenced_entity_ids(
            self.hass, targets.TargetSelection(data)
        )
        for light in self.settings["lights"]:
            uid = light["id"]
            state = self.state(uid)
            if not state or (
                data.get("entity_id") != "all"
                and state.entity_id not in refs.referenced | refs.indirectly_referenced
            ):
                continue
            mem = self.memory.get(uid)
            if not mem:
                continue
            if mem.preview:
                mem.preview.cancel_timer()
                mem.preview = None
            mem.interrupt()
            mem.explicit = monotonic() + 5
            if mem.ramp:
                self.task(self.stop(mem))

    @callback
    def changed(self, event):
        if not event.data["entity_id"].startswith("light."):
            return
        state = event.data["new_state"]
        old = event.data["old_state"]
        if not state or not (light := self.lookup(state.entity_id)):
            return
        uid = light["id"]
        mem = self.memory[uid]
        if mem.preview:
            mem.preview.observe(state)
            return
        if self.closed:
            return
        if state.state == "off" and old and old.state == "on":
            if mem.ramp:
                self.task(self.stop(mem))
            manual = mem.manual
            mem.reset()
            mem.period = target(self.settings, light, dt_util.now())[0]
            if self.active(light) and manual:
                mem.recall = manual
                mem.expires = monotonic() + 120
            return
        if state.state != "on" or not dimmable(state) or not self.active(light):
            return
        level = state.attributes.get("brightness")
        if not old or old.state != "on":
            if mem.ramp or mem.explicit > monotonic():
                mem.paused = True
                return
            data = self.turn_on_data(light, mem, state)
            mem.recall = None
            mem.correction = self.task(self.correct(uid, mem, data))
        elif level and level != old.attributes.get("brightness"):
            if not mem.ramp and (
                state.context.id in self.own
                or (
                    mem.expected
                    and monotonic() < mem.until
                    and abs(level - mem.expected) <= 2
                )
            ):
                return
            mem.interrupt()
            mem.manual = level

    async def correct(self, uid, mem, data):
        await asyncio.sleep(0.35)
        state = self.state(uid)
        if not state or state.state != "on":
            return
        if abs((state.attributes.get("brightness") or 0) - data["brightness"]) > 2 or (
            "color_temp_kelvin" in data
            and abs(
                (state.attributes.get("color_temp_kelvin") or 0)
                - data["color_temp_kelvin"]
            )
            > 25
        ):
            await self.apply(uid, mem, data)
