"""Set up a single installation from the Home Assistant UI."""

import asyncio

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.components import mqtt
from homeassistant.core import callback

from .const import BASE, DOMAIN
from .discovery import parse_devices
from .settings import controllers, lights


class LightSourcesFlow(config_entries.ConfigFlow, domain=DOMAIN):
    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if not mqtt.mqtt_config_entry_enabled(self.hass):
            return self.async_abort(reason="mqtt_required")
        errors = {}
        if user_input is not None:
            topic = user_input["base_topic"].strip().strip("/")
            if topic and not any(c in topic for c in "+#\0"):
                count = await self.discover(topic)
                return self.async_create_entry(
                    title="Light Sources",
                    data={"base_topic": topic},
                    description="default",
                    description_placeholders={
                        "lights": str(len(lights(self.hass))),
                        "controllers": count,
                    },
                )
            errors["base_topic"] = "invalid_topic"
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required("base_topic", default=BASE): str}),
            errors=errors,
        )

    async def discover(self, topic):
        if not await mqtt.async_wait_for_mqtt_client(self.hass):
            return "waiting for MQTT"
        result = asyncio.get_running_loop().create_future()

        @callback
        def received(msg):
            if result.done():
                return
            try:
                devices = parse_devices(msg.payload)
            except (TypeError, ValueError):
                return
            result.set_result(
                str(len(controllers(self.hass, {"controllers": devices})))
            )

        remove = await mqtt.async_subscribe(
            self.hass, topic + "/bridge/devices", received
        )
        try:
            return await asyncio.wait_for(result, timeout=1.5)
        except TimeoutError:
            return "waiting for Zigbee2MQTT"
        finally:
            remove()
