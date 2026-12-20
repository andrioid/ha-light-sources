"""Set up a single installation from the Home Assistant UI."""

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.components import mqtt

from .const import BASE, DOMAIN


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
                return self.async_create_entry(
                    title="Light Sources", data={"base_topic": topic}
                )
            errors["base_topic"] = "invalid_topic"
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required("base_topic", default=BASE): str}),
            errors=errors,
        )
