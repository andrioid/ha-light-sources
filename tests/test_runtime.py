"""Exercise state changes with HA registries and controlled local time."""

import asyncio
from copy import deepcopy
from datetime import datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

import pytest
from homeassistant.core import Context
from homeassistant.helpers import entity_registry as er

from custom_components.light_sources.insights import conflict, display_percent
from custom_components.light_sources.preview import test_level as preview
from custom_components.light_sources.runtime import Runtime
from custom_components.light_sources.settings import DEFAULTS


@pytest.fixture
async def lab(hass):
    entity = er.async_get(hass).async_get_or_create(
        "light", "test", "spots", suggested_object_id="spots"
    )
    button = {"ieee": "0x1", "device_id": "test", "key": "1", "behavior": "toggle"}
    config = {"id": entity.id, "enabled": True, "overrides": {}, "buttons": [button]}
    settings = deepcopy(DEFAULTS)
    settings["lights"].append(config)
    inv = {"settings": settings, "controllers": [], "dimmers": {}}
    runtime = Runtime(hass, SimpleNamespace(data={"base_topic": "zigbee2mqtt"}), inv)
    runtime.call = AsyncMock()

    def state(level):
        attrs = {"supported_color_modes": ["brightness"]}
        if level:
            attrs["brightness"] = level
        hass.states.async_set(entity.entity_id, "on" if level else "off", attrs)

    state(None)
    with patch(
        "custom_components.light_sources.runtime.dt_util.now",
        return_value=datetime(2026, 12, 20, 21, 59),
    ) as clock:
        await runtime.configure()
        try:
            yield runtime, config, runtime.memory[entity.id], state, clock
        finally:
            await runtime.close()


async def test_recall_then_clear(hass, lab):
    rt, l, mem, state, _clock = lab
    state(178)
    state(84)
    state(None)
    await hass.async_block_till_done()
    assert mem.recall == 84
    await rt.dispatch(l["id"], ("0x1", "1"), "toggle")
    assert rt.call.call_args.kwargs == {"brightness": 84}
    state(84)
    state(None)
    await hass.async_block_till_done()
    assert mem.recall is None


async def test_boundary_and_expiry(hass, lab):
    rt, l, mem, _state, clock = lab
    mem.recall, mem.expires = 56, 0
    data = rt.turn_on_data(l, mem, rt.state(l["id"]))
    assert data["brightness"] == 178
    mem.recall, mem.expires = 56, float("inf")
    clock.return_value = datetime(2026, 12, 20, 22, 5)
    assert rt.turn_on_data(l, mem, rt.state(l["id"]))["brightness"] == 128
    assert mem.recall is None


async def test_external_on_and_explicit(hass, lab):
    rt, _l, _mem, state, _clock = lab
    state(33)
    await hass.async_block_till_done()
    assert rt.call.call_args.kwargs == {"brightness": 178}
    state(None)
    await hass.async_block_till_done()
    rt.call.reset_mock()
    rt.service(
        SimpleNamespace(
            context=Context(),
            data={
                "domain": "light",
                "service": "turn_on",
                "service_data": {"entity_id": ["light.spots"], "brightness_pct": 25},
            },
        )
    )
    state(64)
    await hass.async_block_till_done()
    rt.call.assert_not_called()


async def test_schedule_interrupt_and_reenable(hass, lab):
    rt, l, mem, state, clock = lab
    state(178)
    state(102)
    await hass.async_block_till_done()
    assert mem.manual == 102
    clock.return_value = datetime(2026, 12, 20, 22)
    await rt.tick(clock())
    await hass.async_block_till_done()
    assert mem.manual == 102 and mem.paused
    rt.call.reset_mock()
    clock.return_value = datetime(2026, 12, 20, 22, 5)
    await rt.tick(clock())
    await hass.async_block_till_done()
    rt.call.assert_not_called()
    await rt.resume(l["id"])
    assert rt.call.call_args.kwargs == {"brightness": 128}
    assert not mem.paused
    state(150)
    await hass.async_block_till_done()
    rt.call.reset_mock()
    clock.return_value = datetime(2026, 12, 20, 22, 6)
    await rt.tick(clock())
    await hass.async_block_till_done()
    rt.call.assert_not_called()
    old = deepcopy(rt.settings)
    rt.settings["enabled"] = False
    await rt.configure(old)
    state(None)
    await hass.async_block_till_done()
    await rt.dispatch(l["id"], ("0x1", "1"), "toggle")
    assert rt.call.call_args.kwargs == {}
    state(150)
    await hass.async_block_till_done()
    old = deepcopy(rt.settings)
    rt.settings["enabled"] = True
    await rt.configure(old)
    await hass.async_block_till_done()
    assert rt.call.call_args.kwargs == {"brightness": 117}


async def test_rename_and_ignored_messages(hass, lab):
    rt, _l, _mem, _state, _clock = lab
    d = {
        "name": "Test / Remote",
        "ieee": "0x1",
        "model": "QUAD-ZIG-SW",
        "actions": ["single", "hold", "release"],
    }
    rt.inventory["controllers"] = [d]
    remove = Mock()
    with patch(
        "custom_components.light_sources.runtime.mqtt.async_subscribe",
        return_value=remove,
    ) as sub:
        await rt.sync()
        topic = "zigbee2mqtt/Test / Remote/action"
        assert sub.call_args.args[1] == topic
        d["name"] = "Renamed"
        await rt.sync()
        remove.assert_called_once()
        rt.message(
            SimpleNamespace(topic=topic, payload="button_1_single", retain=False)
        )
        new = "zigbee2mqtt/Renamed/action"
        for a, retain in [
            ("", False),
            ("button_1_double", False),
            ("button_1_single", True),
        ]:
            rt.message(SimpleNamespace(topic=new, payload=a, retain=retain))
        await hass.async_block_till_done()
        rt.call.assert_not_called()
        er.async_get(hass).async_update_entity(
            "light.spots", new_entity_id="light.renamed"
        )
        hass.states.async_set(
            "light.renamed", "off", {"supported_color_modes": ["brightness"]}
        )
        rt.message(SimpleNamespace(topic=new, payload="button_1_single", retain=False))
        await hass.async_block_till_done()
        assert rt.call.call_args.args[0].entity_id == "light.renamed"


async def test_native_safety_stop(lab):
    rt, l, mem, _state, _clock = lab
    with (
        patch.object(rt, "native_topic", return_value="test/set"),
        patch("custom_components.light_sources.runtime.mqtt.async_publish") as publish,
        patch(
            "custom_components.light_sources.runtime.asyncio.sleep",
            side_effect=TimeoutError,
        ),
    ):
        await rt.ramp(l["id"], mem, -1, True)
        assert [x.args[-1] for x in publish.call_args_list] == [
            '{"brightness_move": -32}',
            '{"brightness_move":"stop"}',
        ]


async def test_manual_interrupt_wins_before_correction(hass, lab):
    rt, _, mem, state, _ = lab
    state(25)
    state(110)
    await hass.async_block_till_done()
    assert mem.paused and mem.manual == 110
    rt.call.assert_not_called()


async def test_no_period_changes_when_disabled(hass, lab):
    rt, light, mem, state, clock = lab
    old = deepcopy(rt.settings)
    light["enabled"] = False
    await rt.configure(old)
    state(121)
    await hass.async_block_till_done()
    clock.return_value = datetime(2026, 12, 20, 22, 10)
    await rt.tick(clock())
    await hass.async_block_till_done()
    rt.call.assert_not_called()
    state(None)
    await hass.async_block_till_done()
    assert mem.recall is None


async def test_own_acknowledgment_does_not_create_memory(hass, lab):
    _rt, _, mem, state, _ = lab
    state(33)
    await hass.async_block_till_done()
    state(178)
    state(None)
    await hass.async_block_till_done()
    assert mem.recall is None


async def test_live_preview_preserves_manual(hass, lab):
    rt, light, mem, state, clock = lab
    uid = light["id"]
    state(178)
    state(100)
    await hass.async_block_till_done()
    owner = object()

    async def reflect(_state, service, **data):
        state(data.get("brightness"))
        await asyncio.sleep(0)

    rt.call.side_effect = reflect
    await preview(rt, uid, owner, 10, "Nat")
    assert rt.state(uid).attributes["brightness"] == 26
    with pytest.raises(ValueError, match="administrator"):
        await preview(rt, uid, object(), 80, "Dag")
    await preview(rt, uid, owner, 20, "Nat")
    clock.return_value = datetime(2026, 12, 20, 22, 5)
    await rt.tick(clock())
    await hass.async_block_till_done()
    assert rt.state(uid).attributes["brightness"] == 51
    await preview(rt, uid, owner)
    assert rt.state(uid).attributes["brightness"] == mem.manual == 100
    assert mem.paused and not mem.preview


async def test_preview_expiry(hass, lab):
    rt, light, mem, state, _clock = lab
    mem.recall, mem.expires = 50, float("inf")

    async def reflect(_state, service, **data):
        state(data.get("brightness"))
        await asyncio.sleep(0)

    rt.call.side_effect = reflect
    with patch("custom_components.light_sources.preview.async_call_later") as timer:
        await preview(rt, light["id"], object(), 100, "Dag")
        assert timer.call_args.args[1] == 60
        await timer.call_args.args[2](None)
    assert rt.state(light["id"]).state == "off"
    assert mem.recall == 50 and not mem.preview


async def test_activity_limit(lab):
    rt, *_ = lab
    rt.sources["remote/action"] = ({"name": "Remote", "ieee": "0x1"}, {})
    for i in range(25):
        rt.message(SimpleNamespace(topic="remote/action", payload=str(i), retain=False))
    assert len(rt.events) == 20 and rt.events[0]["gesture"] == "24"
    assert rt.events[-1]["gesture"] == "5"


def test_automation_conflicts():
    device = {"keys": ["1"], "actions": ["button_1_single"], "device_id": "test"}
    topic = "base/Office / living/action"
    mqtt = {"trigger": "mqtt", "topic": topic, "payload": "button_1_single"}
    direct = {
        "platform": "device",
        "type": "action",
        "subtype": "button_1_single",
        "device_id": "test",
    }
    for trigger in (mqtt, direct):
        assert conflict({"trigger": trigger}, device, topic) == (
            ["button_1_single"],
            True,
        )
        assert conflict(
            {"triggers": [dict(trigger, enabled=False)]}, device, topic
        ) == ([], False)
    for trigger in (
        dict(mqtt, payload="button_1_double"),
        dict(mqtt, value_template="template"),
    ):
        assert conflict({"trigger": trigger}, device, topic) == ([], True)


def test_minimum_brightness_is_visible():
    assert display_percent(1) == 0.4
    assert display_percent(178) == 70
    assert display_percent(254) == 100
