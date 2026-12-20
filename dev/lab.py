"""Bootstrap the isolated Compose lab and smoke-test the HA APIs."""

import asyncio
import secrets
from pathlib import Path

import aiohttp

ROOT = "http://127.0.0.1:18123"
CLIENT = ROOT + "/"
LOCAL = Path(__file__).parent / ".local"
FLOW = "/api/config/config_entries/flow"


async def run():
    LOCAL.mkdir(exist_ok=True, mode=0o700)
    async with aiohttp.ClientSession(base_url=ROOT) as s:

        async def post(path, payload):
            async with s.post(path, json=payload, allow_redirects=False) as r:
                if not r.ok:
                    raise RuntimeError(path, r.status, (await r.text())[:300])
                return await r.json(content_type=None)

        async def get(path):
            async with s.get(path) as r:
                r.raise_for_status()
                return await r.json()

        for attempt in range(60):
            try:
                steps = await get("/api/onboarding")
                break
            except aiohttp.ClientResponseError as err:
                # HA removes onboarding routes after a completed setup and restart.
                if err.status != 404:
                    raise
                steps = []
                break
            except aiohttp.ClientError:
                if attempt == 59:
                    raise
                await asyncio.sleep(1)
        pending = {x["step"] for x in steps if not x["done"]}
        password = LOCAL / "password"
        if "user" in pending:
            password.write_text(secrets.token_urlsafe(24))
            password.chmod(0o600)
            auth = await post(
                "/api/onboarding/users",
                {
                    "name": "Lab admin",
                    "username": "lab",
                    "password": password.read_text(),
                    "client_id": CLIENT,
                    "language": "en",
                },
            )
            code = auth["auth_code"]
        else:
            start = await post(
                "/auth/login_flow",
                {
                    "client_id": CLIENT,
                    "handler": ["homeassistant", None],
                    "redirect_uri": CLIENT,
                },
            )
            auth = await post(
                "/auth/login_flow/" + start["flow_id"],
                {
                    "username": "lab",
                    "password": password.read_text(),
                    "client_id": CLIENT,
                },
            )
            code = auth["result"]
        async with s.post(
            "/auth/token",
            data={
                "grant_type": "authorization_code",
                "code": code,
                "client_id": CLIENT,
            },
        ) as r:
            token = (await r.json())["access_token"]
        s.headers["Authorization"] = "Bearer " + token
        for step in ["core_config", "analytics", "integration"]:
            if step in pending:
                await post(
                    "/api/onboarding/" + step,
                    {"client_id": CLIENT, "redirect_uri": CLIENT}
                    if step == "integration"
                    else {},
                )
        config = await get("/api/config")
        print(config["version"], config["location_name"])
        if config["location_name"] != "Lighting lab":
            raise RuntimeError("Unexpected HA instance")
        for domain, options in [
            (
                "mqtt",
                {
                    "broker": "broker",
                    "port": 1883,
                    "protocol": "5",
                    "other_settings": {"set_client_cert": False, "set_ca_cert": "off"},
                },
            ),
            ("light_sources", {"base_topic": "zigbee2mqtt"}),
        ]:
            if not any(
                x["domain"] == domain
                for x in await get("/api/config/config_entries/entry")
            ):
                flow = await post(
                    FLOW, {"handler": domain, "show_advanced_options": False}
                )
                if flow["type"] != "form":
                    raise RuntimeError(flow)
                result = await post(FLOW + "/" + flow["flow_id"], options)
                if result["type"] != "create_entry":
                    raise RuntimeError(
                        result["type"],
                        result.get("errors"),
                        str(result.get("data_schema"))[:550],
                    )
            for _ in range(30):
                entries = await get("/api/config/config_entries/entry")
                entry = next(x for x in entries if x["domain"] == domain)
                if entry["state"] == "loaded":
                    break
                await asyncio.sleep(0.5)
            else:
                raise RuntimeError(domain, entry["state"])
            print(domain, "loaded")
        async with s.ws_connect("/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": token})
            assert (await ws.receive_json())["type"] == "auth_ok"
            for i in range(1, 31):
                await ws.send_json({"id": i, "type": "light_sources/inventory"})
                res = await ws.receive_json()
                assert res["success"], res
                lights = [
                    x["entity_id"]
                    for x in await get("/api/states")
                    if x["entity_id"].startswith("light.")
                ]
                buttons = res["result"]["controllers"]
                if len(buttons) == 3 and len(lights) == 4:
                    break
                await asyncio.sleep(0.5)
            print(lights, [x["name"] for x in buttons])
            assert len(buttons) == 3 and len(lights) == 4
        print(ROOT + "/light-sources")


if __name__ == "__main__":
    asyncio.run(run())
