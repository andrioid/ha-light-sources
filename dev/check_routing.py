"""End-to-end check for the three test bindings created by check-panel --configure."""

import json
from queue import Empty, Queue
from time import monotonic

import paho.mqtt.client as mqtt

events = Queue()
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_message = lambda c, u, m: events.put(json.loads(m.payload))
client.connect("broker")
client.loop_start()
base = "zigbee2mqtt/"
client.subscribe(base + "Spots")


def fire(name, action):
    client.publish(base + name + "/action", action, qos=1).wait_for_publish(3)


def settle(delay=0.55):
    global state
    end = monotonic() + delay
    while monotonic() < end:
        try:
            state = events.get(timeout=max(0, end - monotonic()))
        except Empty:
            break
    print(state)
    return state


fuga = "Office / living"
try:
    state = events.get(timeout=3)
    if state["state"] != "OFF":
        fire("Remote", "off")
        assert settle()["state"] == "OFF"
    fire(fuga, "button_1_double")
    fire("Remote", "arrow_left_click")
    assert events.empty()
    assert settle()["state"] == "OFF"
    fire(fuga, "button_1_single")
    assert settle()["state"] == "ON"
    level = state["brightness"]
    fire(fuga, "button_1_hold")
    settle()
    fire(fuga, "button_1_release")
    held = settle()["brightness"]
    assert held != level and settle()["brightness"] == held
    fire("Button", "long")
    assert settle()["state"] == "OFF"
    fire("Remote", "on")
    assert abs(settle()["brightness"] - held) < 3, "Expected two-minute recall"
    fire("Remote", "off")
    assert settle()["state"] == "OFF"
    fire("Remote", "on")
    assert abs(settle()["brightness"] - level) < 3, "Recall must clear on second off"
    fire("Remote", "off")
    assert settle()["state"] == "OFF"
    fire("Remote", "brightness_move_down")
    settle()
    fire("Remote", "brightness_stop")
    assert 1 < settle()["brightness"] < 60
    fire("Remote", "off")
    assert settle()["state"] == "OFF"
    print("Press, ignored gestures, hold/release, recall and hold from off passed")
finally:
    client.disconnect()
    client.loop_stop()
