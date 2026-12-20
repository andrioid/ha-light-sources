"""Small Zigbee2MQTT stand-in. Only connects to the private Compose broker."""

import json
import sys
import time
from pathlib import Path

import paho.mqtt.client as mqtt

BASE = "zigbee2mqtt"
devices = json.loads(Path("/fixtures/devices.json").read_text())
for index, name in [(6, "Mood"), (7, "Plug")]:
    devices.append(
        {
            "friendly_name": name,
            "ieee_address": f"0x{index:016x}",
            "definition": {"model": "Lab " + name, "exposes": []},
        }
    )

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
states = {}
rates = {}


def send(topic, payload):
    client.publish(topic, json.dumps(payload), retain=True)


def announce():
    send(BASE + "/bridge/devices", devices)
    for i, device in enumerate(devices):
        name = device["friendly_name"]
        uid = "zigbee2mqtt_" + device["ieee_address"]
        topic = BASE + "/" + name
        cfg = {
            "device": {
                "identifiers": [uid],
                "name": name,
                "model": device["definition"]["model"],
                "manufacturer": "Lab",
            },
            "unique_id": uid,
            "state_topic": topic,
        }
        if i < 3:
            domain = "sensor"
            cfg.update(
                name="Battery",
                device_class="battery",
                unit_of_measurement="%",
                value_template="{{ value_json.battery }}",
            )
            send(topic, {"battery": 97})
        else:
            domain = "light"
            cfg.update(name=None, schema="json", command_topic=topic + "/set")
            state = states.setdefault(topic, {"state": "OFF"})
            if name != "Plug":
                cfg.update(
                    brightness=True,
                    brightness_scale=254,
                    supported_color_modes=[
                        "color_temp" if name == "Mood" else "brightness"
                    ],
                )
                state.setdefault("brightness", 127)
            if name == "Mood":
                cfg.update(min_mireds=158, max_mireds=495)
                state.setdefault("color_temp", 370)
                state["color_mode"] = "color_temp"
            send(topic, state)
            client.subscribe(topic + "/set")
        send(f"homeassistant/{domain}/{uid}/config", cfg)


def command(topic, cmd):
    state = states[topic]
    if "state" in cmd:
        state["state"] = cmd["state"]
        rates.pop(topic, None)
    if "brightness" in state:
        if "brightness" in cmd:
            state["brightness"] = max(1, min(254, int(cmd["brightness"])))
            rates.pop(topic, None)
        if "color_temp" in state and "color_temp" in cmd:
            state["color_temp"] = cmd["color_temp"]
        move = cmd.get("brightness_move", cmd.get("brightness_move_onoff"))
        if move is not None:
            rates.pop(topic, None)
            if move != "stop" and move:
                if state["state"] == "OFF" and "brightness_move_onoff" in cmd:
                    state.update(state="ON", brightness=1)
                if state["state"] == "ON":
                    rates[topic] = (time.monotonic(), state["brightness"], int(move))
    send(topic, state)


def message(client, userdata, msg):
    if msg.topic == "homeassistant/status":
        if msg.payload == b"online":
            announce()
        return
    print(msg.topic, msg.payload)
    try:
        command(msg.topic.removesuffix("/set"), json.loads(msg.payload))
    except (TypeError, KeyError, ValueError):
        print("Invalid simulated command")


def connected(client, userdata, flags, reason, properties):
    client.subscribe("homeassistant/status")
    announce()
    print("Published lab inventory")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        _, name, action = sys.argv
        assert name in [d["friendly_name"] for d in devices[:3]]
        client.connect("broker")
        client.loop_start()
        client.publish(f"{BASE}/{name}/action", action, qos=1).wait_for_publish(5)
        client.disconnect()
        client.loop_stop()
    else:
        client.on_connect = connected
        client.on_message = message
        client.connect("broker")
        while True:
            if client.loop(timeout=0.1) != mqtt.MQTT_ERR_SUCCESS:
                time.sleep(1)
                try:
                    client.reconnect()
                except OSError:
                    continue
            for topic, (start, level, rate) in list(rates.items()):
                value = max(
                    1, min(254, round(level + rate * (time.monotonic() - start)))
                )
                if value == (254 if rate > 0 else 1):
                    rates.pop(topic)
                if states[topic]["brightness"] != value:
                    states[topic]["brightness"] = value
                    send(topic, states[topic])
