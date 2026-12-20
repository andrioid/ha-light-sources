# Light Sources

Assign Zigbee2MQTT buttons to lights and schedule brightness and colour
temperature in Home Assistant. One integration entry provides the admin-only
**Light Sources** panel. No YAML configuration is needed for Light Sources.

## HACS installation after publication

This development build has been tested with simulated devices on Home Assistant
Core 2026.12.2. Physical device verification is pending.

1. Open HACS and select **Custom repositories** from the menu.
2. Enter `https://github.com/andrioid/ha-light-sources` and choose **Integration**.
3. Download **Light Sources** and restart Home Assistant.
4. Configure MQTT, then add **Light Sources** under **Settings → Devices & services**.

HACS downloads the integration directory, including the compiled panel.
No separate frontend resource is required. After a code update, restart Home
Assistant. Panel settings apply immediately.

## Using the panel

1. Set up MQTT in Home Assistant. Add Light Sources and confirm the Zigbee2MQTT
   base topic. The default is `zigbee2mqtt`.
2. Follow **Open Light Sources** after setup or open the panel from the
   sidebar or integration page. Select **Add light** and search by name,
   area or entity ID. Day periods
   are selected by default for dimmable lights. Deselect them before saving
   if another system already controls brightness.
3. Expand a light and choose **Add button**. Search for a controller or
   identify it by pressing a key. Existing bindings and automations still
   run during identification. Moving a key from another light takes a
   separate confirmation. Each gesture has one owner in Light Sources.
4. Choose **Brightness** to override a period for this light. Blank values
   inherit the defaults under **Day periods**. **Test** turns on just this
   light using the draft brightness and applicable colour temperature.
   Adjust the slider to try a different level. **Stop testing**, **Cancel**
   and **Save** end the test and request the previous on/off state and,
   if on, its reported brightness and colour. Only **Save** keeps edits.
   A server timer also ends an idle test after 60 seconds. Check the light
   if it goes offline during testing.
5. Check **Diagnostics** for MQTT and inventory status and the latest 20
   button events. These events stay in memory. The panel flags matching
   automation triggers and broader controller references where available.
   Check the linked automations before switching over. Templates, wildcards
   and indirect references can hide matches. Light Sources never edits
   automations.

| Controller | Available bindings |
|---|---|
| Fuga QUAD-ZIG-SW | Single press on keys 1–4. Hold alternates dimming direction. Double and triple presses are ignored. |
| IKEA STYRBAR | Up + Down as one pair. Press for on/off, hold to brighten/dim. Arrows are ignored. |
| SONOFF SNZB-01P | Single, Double and Long are independent press gestures. |

An assigned hold while off starts at minimum and brightens. Release stops
movement. A full ramp takes about eight seconds and a missing release has a
ten-second timeout. Known Zigbee dimmers use native MQTT movement. Other
dimmable lights receive stepped brightness commands. On/off lights only
receive press actions.

## Brightness rules

| Period | Local start | Brightness | Colour temperature |
|---|---|---|---|
| Morgen | 06:00 | 60% | 2700 K |
| Dag | 09:00 | 100% | 3500 K |
| Aften | 18:00 | 70% | 2400 K |
| Nat | 22:00 | 10% | 2020 K |

- The schedule fades over 15 minutes using ten-second updates. A light
  switched on mid-fade joins the current level. A manual adjustment stops
  the fade and suspends the schedule across period changes until you turn
  the light off or select **Resume schedule**. Colour temperature stays
  within the light's range.
- Switch off after a manual adjustment and back on within two minutes to
  recall that brightness. Another off without an adjustment clears recall.
  A period change while off clears recall, as does a restart. Brightness history stays in RAM.
- A restart or re-enabling periods applies the current schedule to lights
  already on. The master switch preserves each light's individual setting.
  With scheduling off the light handles its own ordinary turn-on level.
- Light Sources includes the target in its turn-on command. For other turn-ons
  it checks the reported level after 350 ms and can issue one correction.
  A brief flash is possible. Explicit HA light brightness calls take priority.
  Missing service context and delayed hardware reports can make attribution
  ambiguous. No persistent dimmer settings are written.

Configuration lives in the HA config entry. Lights use entity registry IDs.
Controller bindings store the device ID and IEEE address. Retained
`bridge/devices` messages update exact action topics after renames. Use
Refresh to update the visible list after device changes.

## Start the isolated lab

Use Docker Compose with inline config support, Python 3.14 and Node 24.
Run from the repository root with a Python virtual environment.

```sh
python3.14 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
npm ci
npm run build
docker compose up -d
.venv/bin/python dev/lab.py
```

Open [the panel](http://127.0.0.1:18123/light-sources) with username
`lab` and the generated password in `dev/.local/password`. Keep that file
with the local Docker volume. The bootstrap only targets this loopback port.
It completes onboarding for an empty lab and uses HA configuration flows
to add MQTT and Light Sources. Repeating the command checks the existing lab.

Home Assistant Core 2026.12.2, Mosquitto and the simulator share an
internal Docker network. A TCP gateway publishes only two loopback ports for the HA UI and simulator.
The broker accepts anonymous clients inside the lab and has no published
port. The component is mounted read-only. The Compose HA config is only
for the test host. It contains no light or button assignments.

After editing Python, run `docker compose restart ha` and repeat the lab
check. After editing the panel, run `npm run build` and hard-refresh.
Stop with `docker compose down`. The named volume preserves lab data.

## Try the simulator

Open [Device simulator](http://127.0.0.1:18124) beside the panel.
Click or hold a button, watch the light level and inspect MQTT activity.
The page also offers direct simulated external switching and dimming.
It ships only in the development stack.

For a reproducible example on an empty lab, run
`node dev/check-panel.cjs --configure` with Chrome installed. It creates
Spots with Fuga Key 1, STYRBAR Up + Down and SONOFF Long. These are sample
bindings only. The test scripts use the default period names and sample
devices. Run the editing checks only in a disposable lab.

## Checks

```sh
.venv/bin/python -m pytest -q
.venv/bin/ruff check custom_components dev tests
.venv/bin/python dev/lab.py
node dev/check-panel.cjs
.venv/bin/python dev/package.py
```

The pytest plugin currently pins HA 2026.10.4. Docker checks the target
2026.12.2 runtime. The browser test requires Google Chrome. It verifies
login, discovery and search and saves a local screenshot in
`dev/.local/panel.png`. For a new lab, run the following in order. The first command checks
direct device movement before any bindings exist. The remaining steps
create demo bindings, exercise edits, restart HA and verify button routing.

```sh
docker compose exec -T simulator python - < dev/check_devices.py
node dev/check-panel.cjs --configure --exercise --extra
docker compose restart ha
.venv/bin/python dev/lab.py
node dev/check-panel.cjs --move
docker compose exec -T simulator python - < dev/check_routing.py
node dev/check-console.cjs
```

The archive in `dist/` contains the component, compiled panel and license
notices. It uses the manual `custom_components/light_sources/` layout.
HACS uses the repository layout directly. The GitHub workflow checks HACS
metadata separately from the local test suite.

## Simulator

The fixture uses synthetic names and addresses with exposes from
zigbee-herdsman-converters 26.139.0. It covers QUAD-ZIG-SW, STYRBAR,
SNZB-01P, GL-SD-003P and 98425034. The simulator adds a colour-temperature
light and a simple on/off light. The latter approximates a wrapped plug.
Controllers publish battery discovery so HA creates their registry devices.
Actions use separate, non-retained topics. For example, run

```sh
docker compose exec simulator python /devtools/simulator.py 'Office / living' button_1_single
```

The simulator handles JSON light state, brightness, colour temperature,
brightness movement and stop. It does not model radio timing, firmware
quirks or real hardware transitions. It has no connection to physical devices.


## License

Light Sources is released under the [MIT license](LICENSE).
The bundled [Lit frontend dependencies](custom_components/light_sources/THIRD_PARTY_NOTICES.txt)
and [device fixture source](tests/fixtures/LICENSE) retain their own notices.
