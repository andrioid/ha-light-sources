const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.goto("http://127.0.0.1:18124");
    const spot = page.locator("#Spots button");
    const key = page.getByRole("button", { name: "Key 1" });
    const wait = async (s) => spot.filter({ hasText: s }).waitFor();
    await wait("OFF");
    await key.click();
    await wait("ON");
    await page.waitForTimeout(600);
    const meter = page.locator("#Spots output");
    const from = await meter.innerText();
    await key.hover();
    await page.mouse.down();
    await page.waitForTimeout(1100);
    await page.mouse.up();
    await page.waitForTimeout(550);
    const to = await meter.innerText();
    assert.notEqual(from, to);
    await page.waitForTimeout(450);
    assert.equal(await meter.innerText(), to);
    await page.screenshot({ path: "dev/.local/controls.png", fullPage: true });
    await page.getByRole("button", { name: "Long" }).click();
    await wait("OFF");
    console.log(
      "Simulated click, hold, release and long press passed",
      from,
      to,
    );
  } finally {
    await browser.close();
  }
})();
