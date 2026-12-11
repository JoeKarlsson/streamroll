import { test, expect, type Page } from "@playwright/test";
import { gotoQuiet } from "./helpers";

// Chrome's page translation swaps every bare text node for <font><font>…</font></font>.
// A React text node beside a conditional element then crashes the app with
// "insertBefore/removeChild: not a child of this node" (French visitors, 2026-12-07/08).
async function translatePage(page: Page) {
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (node.nodeValue!.trim() && !node.parentElement!.closest("script, style, font")) nodes.push(node);
    }
    for (const node of nodes) {
      const outer = document.createElement("font");
      const inner = document.createElement("font");
      inner.textContent = node.nodeValue!.toUpperCase();
      outer.append(inner);
      node.replaceWith(outer);
    }
  });
}

// Translating before React hydrates swaps the server text it expects for <font>, so hydration fails
// with error #418 instead of reaching the click crash this spec is after; `load` can fire before hydration ends.
async function waitUntilReactHydrated(page: Page) {
  await page.waitForFunction(() =>
    [...document.body.querySelectorAll("*:not(script, next-route-announcer)")].every((el) =>
      Object.keys(el).some((key) => key.startsWith("__reactFiber$")),
    ),
  );
}

test("every home control still works on a translated page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await gotoQuiet(page, "/");
  await waitUntilReactHydrated(page);
  await translatePage(page);
  const controls = page.locator("main button:visible");
  let clicked = 0;
  // The count grows as disclosures open, so re-read it each pass.
  for (let i = 0; i < (await controls.count()); i++) {
    const control = controls.nth(i);
    // Generating spends Runway credits; the key form and downloads leave the page's state.
    if (/generate|animate|key|download/i.test(await control.innerText())) continue;
    if (await control.isDisabled()) continue;
    await control.click();
    clicked++;
    expect(errors, `after clicking control ${i}`).toEqual([]);
    await translatePage(page);
  }
  expect(clicked).toBeGreaterThan(40);
});
