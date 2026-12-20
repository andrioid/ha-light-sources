"""Run inside the Compose simulator to exercise its private MQTT topics."""

import json
from queue import Queue
from subprocess import run
from time import sleep

import paho.mqtt.client as mqtt

events = Queue()
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_message = lambda c, u, msg: events.put(msg)
client.connect("broker")
client.loop_start()
action = "zigbee2mqtt/Office / living/action"
topic = "zigbee2mqtt/Spots"


def send(**cmd):
    client.publish(topic + "/set", json.dumps(cmd)).wait_for_publish(3)


def read():
    msg = events.get(timeout=3)
    assert msg.topic == topic
    return json.loads(msg.payload)


try:
    client.subscribe([(topic, 0), (action, 0)])
    original = read()
    run(
        ["python", "/devtools/simulator.py", "Office / living", "button_1_hold"],
        check=True,
    )
    hold = events.get(timeout=3)
    assert hold.topic == action and hold.payload == b"button_1_hold"
    try:
        send(state="ON", brightness=64)
        assert read()["brightness"] == 64
        send(brightness_move=32)
        assert read()["state"] == "ON"
        assert read()["brightness"] > 64
        send(brightness_move="stop")
        stopped = read()
        sleep(0.4)
        assert events.empty()
        print("Action, dimming and stop passed", stopped)
    finally:
        send(**original)
        assert read() == original
finally:
    client.disconnect()
    client.loop_stop()
