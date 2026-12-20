"""Light Sources admin panel and controller runtime."""

import asyncio
import logging
from pathlib import Path

import voluptuous as vol
from homeassistant.components import frontend, mqtt, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback
from homeassistant.exceptions import ConfigEntryNotReady, HomeAssistantError

from .const import DOMAIN, PANEL
from .discovery import dimmer_topics, parse_devices
from .insights import details
from .preview import test_level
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
    websocket_api.async_register_command(hass, ws_control)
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
    devices = controllers(hass, inventory)
    available = lights(hass)
    return {
        **details(hass, inventory, devices, available),
        "controllers": devices,
        "received": inventory["received"],
        "lights": available,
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
        if any(m.preview for m in runtime.memory.values()):
            connection.send_error(
                msg["id"], "testing", "Stop active brightness tests before saving."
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


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/control",
        vol.Required("uid"): str,
        vol.Required("action"): vol.In(["resume", "preview", "stop"]),
        vol.Optional("level"): vol.All(int, vol.Range(min=1, max=100)),
        vol.Optional("period"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_control(hass, connection, msg):
    inv = hass.data.get(DOMAIN)
    if not inv:
        connection.send_error(msg["id"], "not_loaded", "Light Sources is unloaded")
        return
    async with inv["lock"]:
        runtime = inv["runtime"]
        try:
            if msg["action"] == "resume":
                await runtime.resume(msg["uid"])
            elif msg["action"] == "stop":
                await test_level(runtime, msg["uid"], connection)
            else:
                if "level" not in msg or "period" not in msg:
                    raise ValueError("Choose a period and a brightness.")
                await test_level(
                    runtime, msg["uid"], connection, msg["level"], msg["period"]
                )
        except (ValueError, HomeAssistantError) as err:
            connection.send_error(msg["id"], "control_failed", str(err))
            return
        connection.send_result(msg["id"], None)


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
        if not runtime.closed:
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
        config_panel_domain=DOMAIN,
    )
    hass.data[DOMAIN] = inventory
    await runtime.configure()
    return True


async def async_unload_entry(hass, entry):
    frontend.async_remove_panel(hass, PANEL)
    hass.data.pop(DOMAIN, None)
    return True
