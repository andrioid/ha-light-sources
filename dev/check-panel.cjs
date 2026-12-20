const { chromium } = require("playwright-core");
const fs = require("node:fs");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 1040 },
    });
    page.setDefaultTimeout(7500);
    page.on("pageerror", (e) => console.error(e.message));
    await page.goto("http://127.0.0.1:18123/light-sources");
    await page.locator("input[name=username]").fill("lab");
    await page
      .locator("input[type=password]")
      .fill(fs.readFileSync("dev/.local/password", "utf8"));
    await page.locator("input[type=password]").press("Enter");
    const panel = page.locator("light-sources-panel");
    const btn = (name) => panel.getByRole("button", { name, exact: true });
    const dialog = panel.locator("dialog");
    const pick = async (name) => {
      const search = dialog.getByRole("combobox");
      await search.fill(name);
      await dialog
        .getByRole("option")
        .filter({ hasText: name })
        .first()
        .waitFor();
      await search.press("Enter");
    };
    const save = async () => {
      await btn("Save").click();
      await dialog.waitFor({ state: "hidden", timeout: 3500 });
    };
    const screenshot = async (name) =>
      page.screenshot({ path: "dev/.local/" + name + ".png" });
    try {
      await panel.getByText("4 lights and 3 controllers discovered").waitFor();
      await btn("Day periods").click();
      await panel.getByText(/22:05.*Nat fade.*50%/).waitFor();
      await screenshot("schedule");
      await btn("Lights").click();
      if (process.argv.includes("--configure")) {
        assert.equal(
          await panel.locator("article").count(),
          0,
          "Use a fresh lab to create test bindings",
        );
        await btn("Add light").click();
        await pick("Spots");
        await save();
        for (const [name, key] of [
          ["Office / living", "1"],
          ["Remote", "pair"],
          ["Button", "long"],
        ]) {
          await btn("Add button").click();
          await pick(name);
          await dialog.locator('input[value="' + key + '"]').check();
          await save();
        }
      }
      if (await panel.locator("article").count()) {
        await panel.getByRole("searchbox").fill("office /");
        const card = panel.locator("article").first();
        await card.waitFor();
        if (
          (await card.locator(".heading").getAttribute("aria-expanded")) ===
          "false"
        )
          await card.locator(".heading").click();
        await card.getByText("Up + Down").waitFor();
        await card.getByText("Long").waitFor();
        await btn("Add button").click();
        await pick("Office / living");
        await dialog.getByText("Assigned to Spots").waitFor();
        await dialog.locator('input[value="1"]').check();

        await screenshot("binding");
        await btn("Cancel").click();
        await panel.getByRole("searchbox").fill("");
      }
      if (process.argv.includes("--exercise")) {
        const idle = async () =>
          page.waitForFunction(
            () =>
              !document.querySelector("home-assistant").hass?.connection
                ?.suspended,
          );
        const waitSave = async () => {
          await idle();
          await panel.evaluate(async (el) => {
            while (el.busy) await new Promise((r) => setTimeout(r, 30));
            if (el.error) throw Error(el.error);
          });
        };
        const service = async (service, args = {}) =>
          panel.evaluate(
            async (el, { service, args }) =>
              el.hass.callService("light", service, {
                entity_id: "light.spots",
                ...args,
              }),
            { service, args },
          );
        const checkLevel = async (level) => {
          await page.waitForTimeout(800);
          const b = await panel.evaluate(
            (el) => el.hass.states["light.spots"].attributes.brightness,
          );
          assert(Math.abs(b - level) <= 2, "Expected " + level + " got " + b);
        };
        await btn("Brightness").click();
        for (const field of await dialog.locator("input").all())
          await field.fill("40");
        await save();
        await btn("Brightness").click();
        await dialog.locator('[name="0"]').fill("35");
        await btn("Test").first().click();
        await checkLevel(89);
        await dialog.getByRole("slider").fill("45");
        await checkLevel(115);
        await screenshot("preview");
        await btn("Cancel").click();
        await dialog.waitFor({ state: "hidden" });
        assert.equal(
          await panel.evaluate((el) => el.hass.states["light.spots"].state),
          "off",
        );
        await service("turn_on", { brightness: 73 });
        await checkLevel(73);
        await btn("Refresh").click();
        await waitSave();
        await btn("Resume schedule").waitFor();
        await btn("Brightness").click();
        await dialog.locator('[name="1"]').fill("85");
        await btn("Test").nth(1).click();
        await checkLevel(217);
        await btn("Stop testing").click();
        await checkLevel(73);
        await btn("Cancel").click();
        await btn("Resume schedule").click();
        await checkLevel(102);
        await service("turn_off");
        await page.waitForTimeout(450);
        await service("turn_on");
        await checkLevel(102);
        const local = panel.locator(".schedule input");
        await local.click();
        await waitSave();
        assert(!(await local.isChecked()));
        await btn("Day periods").click();
        const master = panel.getByRole("switch");
        await master.click();
        await waitSave();
        await btn("Lights").click();
        assert(await local.isDisabled());
        await btn("Manage day periods").click();
        await master.click();
        await waitSave();
        await btn("Lights").click();
        assert(!(await local.isChecked()));
        await service("turn_on", { brightness: 64 });
        await checkLevel(64);
        await local.click();
        await waitSave();
        await checkLevel(102);
        await service("turn_off");
        await page.waitForTimeout(450);
        await btn("Brightness").click();
        for (const field of await dialog.locator("input").all())
          await field.fill("");
        await save();
        await btn("Day periods").click();
        await btn("Edit Nat").click();
        await dialog.locator("[name=kelvin]").fill("2100");
        await save();
        await panel.getByText("2100 K").waitFor();
        await btn("Edit Nat").click();
        await dialog.locator("[name=kelvin]").fill("2020");
        await save();
        await btn("Lights").click();
        console.log(
          "Overrides, external correction, explicit brightness, master switch and period editing passed",
        );
      }
      if (process.argv.includes("--extra")) {
        for (const [name, id, key] of [
          ["Mood", "mood", "2"],
          ["Plug", "plug", "3"],
        ]) {
          await btn("Add light").click();
          await pick(name);
          if (id === "plug")
            assert.equal(await dialog.getByRole("switch").count(), 0);
          else assert(await dialog.getByRole("switch").isChecked());
          await save();
          await btn("Add button").click();
          await pick("Office / living");
          await dialog.locator('input[value="' + key + '"]').check();
          await save();
          const sim = await browser.newPage();
          await sim.goto("http://127.0.0.1:18124");
          const keyButton = sim.getByRole("button", { name: "Key " + key });
          const light = sim.locator("#" + name + " button");
          await light.filter({ hasText: "OFF" }).waitFor();
          await keyButton.click();
          await light.filter({ hasText: "ON" }).waitFor();
          await page.waitForTimeout(600);
          if (id === "mood") {
            const before = await sim.locator("#Mood output").innerText();
            const temp = await panel.evaluate(
              (el) => el.hass.states["light.mood"].attributes.color_temp_kelvin,
            );
            assert(temp > 1900 && temp < 4000);
            await keyButton.hover();
            await sim.mouse.down();
            await sim.waitForTimeout(1300);
            await sim.mouse.up();
            await sim.waitForTimeout(400);
            assert.notEqual(
              await sim.locator("#Mood output").innerText(),
              before,
            );
          }
          await keyButton.click();
          await light.filter({ hasText: "OFF" }).waitFor();
          await sim.close();
          await btn("Remove light").click();
          await btn("Remove").click();
          await dialog.waitFor({ state: "hidden" });
        }
        await panel.locator(".heading").first().click();
        console.log(
          "Colour temperature, stepped dimming, plug, add and remove passed",
        );
      }
      if (process.argv.includes("--move")) {
        const stars=panel.locator(".heading").filter({hasText:"Stars"})
        if(await stars.count())await stars.click()
        else{
        await btn("Add light").click();
        await pick("Stars");
        await save();
        }
        const sim = await browser.newPage();
        await sim.goto("http://127.0.0.1:18124");
        const key = sim.getByRole("button", { name: "Key 1" });
        const toggle = async (name, status) => {
          await key.click();
          await sim
            .locator("#" + name + " button")
            .filter({ hasText: status })
            .waitFor({ timeout: 4000 });
        };
        await btn("Add button").click();
        await btn("Identify by pressing a button").click();
        await btn("Stop listening").waitFor();
        await toggle("Spots", "ON");
        await dialog.getByText(/Detected Office/).waitFor();
        await dialog.getByText(/Lab button conflict/).waitFor();
        await btn("Save").click();
        await btn("Move binding").waitFor();
        await screenshot("move");
        await toggle("Spots", "OFF");
        await btn("Move binding").click();
        await dialog.waitFor({ state: "hidden" });
        await toggle("Stars", "ON");
        await toggle("Stars", "OFF");
        await panel.locator(".heading").filter({ hasText: "Spots" }).click();
        await btn("Add button").click();
        await pick("Office / living");
        await dialog.locator('input[value="1"]').check();
        await btn("Save").click();
        await btn("Move binding").click();
        await dialog.waitFor({ state: "hidden" });
        await panel.locator(".heading").filter({ hasText: "Stars" }).click();
        await btn("Remove light").click();
        await btn("Remove").click();
        await dialog.waitFor({ state: "hidden" });
        await btn("Diagnostics").click();
        await panel.getByText("button_1_single").first().waitFor();
        await screenshot("diagnostics");
        await btn("Lights").click();
        await panel.locator(".heading").first().click();
        await sim.close();
        console.log(
          "Physical identification, automation detection, reassignment and diagnostics passed",
        );
      }
      await panel.getByRole("searchbox").blur();
      await screenshot("panel");
      await page.setViewportSize({ width: 375, height: 812 });
      await screenshot("mobile");
      console.log("Admin login, inventory, panel and schedule passed");
    } catch (e) {
      await screenshot("failure");
      console.error(await panel.innerText({ timeout: 1500 }));
      throw e;
    }
  } finally {
    await browser.close();
  }
})();
