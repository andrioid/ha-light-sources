"""Light Sources admin panel and controller runtime."""

import asyncio
import logging
from pathlib import Path

import voluptuous as vol
from homeassistant.components import frontend, mqtt, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback
from homeassistant.exceptions import ConfigEntryNotReady

from .const import DOMAIN, PANEL
from .discovery import dimmer_topics, parse_devices
from .runtime import Runtime
from .settings import DEFAULTS, SCHEMA, controllers, lights, validate

_LOGGER = logging.getLogger(__name__)
ASSETS = "/light_sources_static"


async def async_setup(hass, config):
    """Register process-wide resources once, including across entry reloads."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(ASSETS, str(Path(__file__).parent / "frontend"), False)]
    )
    websocket_api.async_register_command(hass, ws_inventory)
    websocket_api.async_register_command(hass, ws_save)
    return True


@websocket_api.websocket_command({vol.Required("type"): DOMAIN + "/inventory"})
@websocket_api.require_admin
@callback
def ws_inventory(hass, connection, msg):
    """Return only devices matched to MQTT registry entries."""
    inventory = hass.data.get(DOMAIN)
    if inventory is None:
        connection.send_error(msg["id"], "not_loaded", "Light Sources is unloaded")
        return
    connection.send_result(msg["id"], snapshot(hass, inventory))


def snapshot(hass, inventory):
    return {
        "controllers": controllers(hass, inventory),
        "received": inventory["received"],
        "lights": lights(hass),
        "settings": inventory["settings"],
        "revision": inventory["revision"],
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/save",
        vol.Required("revision"): int,
        vol.Required("settings"): SCHEMA,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    inv = hass.data.get(DOMAIN)
    if not inv:
        connection.send_error(msg["id"], "not_loaded", "Light Sources is unloaded")
        return
    async with inv["lock"]:
        runtime = inv["runtime"]
        if runtime.closed or msg["revision"] != inv["revision"]:
            connection.send_error(
                msg["id"], "conflict", "Configuration changed. Refresh and retry."
            )
            return
        old = inv["settings"]
        settings = msg["settings"]
        try:
            validate(settings, old, lights(hass), controllers(hass, inv))
        except ValueError as err:
            connection.send_error(msg["id"], "invalid", str(err))
            return
        revision = inv["revision"] + 1
        hass.config_entries.async_update_entry(
            runtime.entry, options={"settings": settings, "revision": revision}
        )
        inv.update(settings=settings, revision=revision)
        await runtime.configure(old)
        connection.send_result(msg["id"], snapshot(hass, inv))


async def async_setup_entry(hass, entry):
    if not await mqtt.async_wait_for_mqtt_client(hass):
        raise ConfigEntryNotReady("Waiting for MQTT")
    inventory = {
        "received": False,
        "controllers": [],
        "dimmers": {},
        "settings": entry.options.get("settings", DEFAULTS),
        "revision": entry.options.get("revision", 0),
        "lock": asyncio.Lock(),
    }
    runtime = Runtime(hass, entry, inventory)
    inventory["runtime"] = runtime

    @callback
    def receive(message):
        try:
            controllers = parse_devices(message.payload)
        except (ValueError, TypeError):
            _LOGGER.warning("Ignoring invalid bridge/devices payload")
            return
        inventory.update(
            received=True,
            controllers=controllers,
            dimmers=dimmer_topics(message.payload, entry.data["base_topic"]),
        )
        if inventory["settings"]["lights"]:
            runtime.task(runtime.sync())

    entry.async_on_unload(runtime.close)
    topic = entry.data["base_topic"] + "/bridge/devices"
    entry.async_on_unload(await mqtt.async_subscribe(hass, topic, receive))
    await panel_custom.async_register_panel(
        hass,
        PANEL,
        "light-sources-panel",
        sidebar_title="Light Sources",
        sidebar_icon="mdi:lightbulb-group",
        module_url=f"{ASSETS}/panel.js",
        require_admin=True,
    )
    hass.data[DOMAIN] = inventory
    await runtime.configure()
    return True


async def async_unload_entry(hass, entry):
    frontend.async_remove_panel(hass, PANEL)
    hass.data.pop(DOMAIN, None)
    return True
