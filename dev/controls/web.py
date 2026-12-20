"""Loopback-only lab console. No arbitrary topics, HA credentials or LAN access."""

import json
from collections import deque
from pathlib import Path
from time import strftime

import paho.mqtt.client as mqtt
from aiohttp import web

BASE = "zigbee2mqtt/"
ACTIONS = {
    "Office / living": {
        f"button_{i}_{a}"
        for i in range(1, 5)
        for a in ("single", "double", "hold", "release")
    },
    "Remote": {
        "on",
        "off",
        "brightness_move_up",
        "brightness_move_down",
        "brightness_stop",
        "arrow_left_click",
        "arrow_right_click",
    },
    "Button": {"single", "double", "long"},
}
states = {name: {} for name in ("Spots", "Stars", "Mood", "Plug")}
log = deque(maxlen=25)
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)


def connected(client, userdata, flags, reason, properties):
    for name in states:
        client.subscribe(BASE + name)
        client.subscribe(BASE + name + "/set")
    for name in ACTIONS:
        client.subscribe(BASE + name + "/action")


def received(client, userdata, msg):
    name = msg.topic.removeprefix(BASE)
    if name in states:
        states[name] = json.loads(msg.payload)
    else:
        log.appendleft(f"{strftime('%H:%M:%S')}  {name}  {msg.payload.decode()}")


async def page(request):
    return web.FileResponse(Path(__file__).with_name("index.html"))


async def status(request):
    return web.json_response(
        {"lights": states, "events": list(log), "online": client.is_connected()}
    )


async def send(request):
    if (
        request.headers.get("Origin") != "http://127.0.0.1:18124"
        or request.headers.get("X-Lab") != "1"
    ):
        raise web.HTTPForbidden
    data = await request.json()
    name = data["name"]
    value = data["value"]
    if name in ACTIONS and value in ACTIONS[name]:
        topic, payload = name + "/action", value
    elif name in states and value in ("ON", "OFF"):
        topic, payload = name + "/set", json.dumps({"state": value})
    elif (
        name in states
        and name != "Plug"
        and isinstance(value, int)
        and 1 <= value <= 254
    ):
        topic, payload = name + "/set", json.dumps({"state": "ON", "brightness": value})
    else:
        raise web.HTTPBadRequest
    if client.publish(BASE + topic, payload).rc != mqtt.MQTT_ERR_SUCCESS:
        raise web.HTTPServiceUnavailable
    return web.Response(status=204)


if __name__ == "__main__":
    client.on_message = received
    client.on_connect = connected
    client.connect("broker")
    client.loop_start()
    app = web.Application()
    app.add_routes(
        [web.get("/", page), web.get("/status", status), web.post("/send", send)]
    )
    web.run_app(app, port=8124, access_log=None)
