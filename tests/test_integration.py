"""Integration boundary tests using Home Assistant and mocked MQTT."""

from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

import pytest
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import MockConfigEntry, mock_component

from custom_components import light_sources as ls

DEVICES = (Path(__file__).parent / "fixtures/devices.json").read_text()


@pytest.mark.asyncio
async def test_inventory_and_unload(hass):
    entry = MockConfigEntry(domain=ls.DOMAIN, data={"base_topic": "test/house"})
    entry.add_to_hass(hass)
    registry = dr.async_get(hass)
    device = registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={("mqtt", "zigbee2mqtt_0x0000000000000001")},
    )
    with (
        patch.object(ls.mqtt, "async_wait_for_mqtt_client", return_value=True),
        patch.object(ls.mqtt, "async_subscribe", new_callable=AsyncMock) as subscribe,
        patch.object(ls.panel_custom, "async_register_panel") as register,
        patch.object(ls.frontend, "async_remove_panel") as remove,
    ):
        unsubscribe = Mock()
        subscribe.return_value = unsubscribe
        assert await ls.async_setup_entry(hass, entry)
        assert register.call_args.kwargs["require_admin"]
        topic, receive = subscribe.call_args.args[1:]
        assert topic == "test/house/bridge/devices"
        receive(SimpleNamespace(payload=DEVICES))
        assert len(hass.data[ls.DOMAIN]["controllers"]) == 3
        receive(SimpleNamespace(payload="not json"))
        conn = Mock()
        conn.user.is_admin = False
        with pytest.raises(Unauthorized):
            ls.ws_inventory(hass, conn, {"id": 1})
        conn.user.is_admin = True
        ls.ws_inventory(hass, conn, {"id": 2})
        controllers = conn.send_result.call_args.args[1]["controllers"]
        assert [x["device_id"] for x in controllers] == [device.id]
        receive(
            SimpleNamespace(payload=DEVICES.replace("Office / living", "New / name"))
        )
        ls.ws_inventory(hass, conn, {"id": 3})
        assert (
            conn.send_result.call_args.args[1]["controllers"][0]["name"] == "New / name"
        )
        assert await ls.async_unload_entry(hass, entry)
        await entry._async_process_on_unload(hass)
        assert unsubscribe.call_count == subscribe.await_count
        remove.assert_called_once_with(hass, ls.PANEL)
        assert ls.DOMAIN not in hass.data


@pytest.mark.asyncio
async def test_flow(hass, enable_custom_integrations):
    mock_component(hass, "panel_custom")
    with (
        patch.object(ls.mqtt, "mqtt_config_entry_enabled", return_value=True),
        patch.object(ls.mqtt, "async_wait_for_mqtt_client", return_value=False),
        patch.object(hass.config_entries, "async_setup", return_value=True),
    ):
        flow = hass.config_entries.flow
        result = await flow.async_init(ls.DOMAIN, context={"source": "user"})
        assert result["type"] == "form"
        result = await flow.async_configure(result["flow_id"], {"base_topic": "bad/#"})
        assert result["errors"] == {"base_topic": "invalid_topic"}
        result = await flow.async_configure(result["flow_id"], {"base_topic": "lab/"})
        assert result["data"] == {"base_topic": "lab"}
        result = await flow.async_init(ls.DOMAIN, context={"source": "user"})
        assert result["type"] == "abort"


async def test_mqtt_required(hass, enable_custom_integrations):
    mock_component(hass, "panel_custom")
    result = await hass.config_entries.flow.async_init(
        ls.DOMAIN, context={"source": "user"}
    )
    assert result["type"] == "abort"
    assert result["reason"] == "mqtt_required"
