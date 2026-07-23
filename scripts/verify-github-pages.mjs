import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";

const localUrl = "http://127.0.0.1:4318/LifeLens/";
const targetUrl = process.env.PAGES_VERIFY_URL ?? localUrl;
let preview;

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForPage(url) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* Preview is still starting. */ }
    await new Promise((resolve) => setTimeout(resolve, 125));
  }
  throw new Error(`GitHub Pages preview did not start at ${url}`);
}

if (!process.env.PAGES_VERIFY_URL) {
  preview = spawn("npx", ["vite", "preview", "--config", "vite.github-pages.config.ts", "--host", "127.0.0.1", "--port", "4318"], {
    stdio: "ignore",
    shell: false,
  });
  await waitForPage(targetUrl);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

try {
  await page.goto(targetUrl, { waitUntil: "networkidle" });
  check(await page.getByRole("heading", { level: 1, name: /pick today.s science outcome/i }).isVisible(), "Lobby heading is missing.");
  check(await page.locator(".game-launch-card").count() === 18, "The lobby must show all 18 public syllabus outcomes.");
  check(await page.locator('.game-launch-card[data-tba="true"]').count() === 15, "Exactly 15 outcomes must be TBA.");
  check(await page.locator(".game-launch-link").count() === 3, "Only 3.1.1, 3.1.2 and 3.1.3 may be launchable.");
  check(await page.getByRole("heading", { level: 2, name: "Classification" }).isVisible(), "Classification group is missing.");
  check(await page.getByRole("heading", { level: 2, name: "Cells" }).isVisible(), "Cells group is missing.");
  check(await page.getByRole("heading", { level: 2, name: "In Context" }).isVisible(), "In Context group is missing.");
  check(await page.getByText("Discuss the role and importance of classification in ordering and organising the diversity of life on Earth", { exact: true }).isVisible(), "The lobby is missing the full 3.1.2 syllabus outcome.");
  check(await page.getByText("Classify species using scientific conventions from the binomial system of classification, including kingdom, phylum, class, order, family, genus and species", { exact: true }).isVisible(), "The lobby is missing the full 3.1.3 syllabus outcome.");

  const lobbyAxe = await new AxeBuilder({ page }).analyze();
  check(!lobbyAxe.violations.some((item) => item.impact === "serious" || item.impact === "critical"), "Lobby has serious or critical accessibility violations.");

  await page.setViewportSize({ width: 320, height: 900 });
  await page.reload({ waitUntil: "networkidle" });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "Lobby overflows at 320 px.");

  const gameUrl = new URL("play/3-1-1/", targetUrl).toString();
  await page.goto(gameUrl, { waitUntil: "networkidle" });
  check(await page.getByRole("heading", { level: 1, name: "MRS GREN: Signs of Life" }).isVisible(), "3.1.1 heading is missing.");
  check((await page.getByRole("region", { name: "Full syllabus outcome 3.1.1" }).innerText()).includes("Describe the characteristics of living things"), "The 3.1.1 page is missing its full syllabus outcome.");
  check((await page.locator(".mrs-atlas-panel").evaluate((element) => getComputedStyle(element).backgroundImage)).includes("/LifeLens/images/mrs-gren-atlas.png"), "The detailed MRS GREN atlas is not loaded from the Pages release path.");
  const mrsAtlasResponse = await context.request.get(new URL("images/mrs-gren-atlas.png", targetUrl).toString());
  check(mrsAtlasResponse.ok() && Number(mrsAtlasResponse.headers()["content-length"] ?? 0) > 1_000_000, "The MRS GREN atlas asset is missing or incomplete.");
  const sound = page.locator('[data-control-id="GAME-AUDIO:3.1.1"]');
  check(await sound.getAttribute("aria-pressed") === "false", "Sound must start on.");
  check((await sound.boundingBox())?.height >= 44, "The sound toggle is smaller than 44 px.");
  await sound.click();
  check(await sound.getAttribute("aria-pressed") === "true", "Mute state did not toggle.");

  await page.locator('[data-control-id="GAME-ACTION:3.1.1:movement:drag-specimens"]').click();
  check((await page.locator(".mrs-combo").innerText()).includes("0/7"), "A wrong action incorrectly advanced the game.");

  const path = [
    ["movement", "advance-time"],
    ["respiration", "glucose-oxygen"],
    ["sensitivity", "gentle-touch"],
    ["growth", "divide-cells"],
    ["reproduction", "pollen-stigma"],
    ["excretion", "co2-lungs"],
    ["nutrition", "light-water-co2"],
  ];
  for (const [station, action] of path) {
    const control = page.locator(`[data-control-id="GAME-ACTION:3.1.1:${station}:${action}"]`);
    await control.focus();
    await page.keyboard.press("Enter");
    check(await page.locator(`.mrs-model[data-model="${station}"]`).getAttribute("data-powered") === "true", `${station} did not show its powered visual state.`);
    const next = page.locator(`[data-control-id="GAME-ACTION:3.1.1:${station}:advance"]`);
    await next.focus();
    await page.keyboard.press("Enter");
  }
  check(await page.getByRole("heading", { name: "MRS GREN fully powered!" }).isVisible(), "The complete keyboard path did not finish.");
  check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "Game overflows at 320 px.");

  const gameAxe = await new AxeBuilder({ page }).analyze();
  check(!gameAxe.violations.some((item) => item.impact === "serious" || item.impact === "critical"), "Game has serious or critical accessibility violations.");

  await page.evaluate(() => localStorage.removeItem("lifelens.game-audio-muted"));
  const classificationUrl = new URL("play/3-1-2/", targetUrl).toString();
  await page.goto(classificationUrl, { waitUntil: "networkidle" });
  check(await page.getByRole("heading", { level: 1, name: "Sort It Out: Classification Challenge" }).isVisible(), "3.1.2 heading is missing.");
  check((await page.getByRole("region", { name: "Full syllabus outcome 3.1.2" }).innerText()).includes("Discuss the role and importance of classification in ordering and organising the diversity of life on Earth"), "The 3.1.2 page is missing its full syllabus outcome.");
  check(await page.locator(".candy-conveyor .candy-visual").count() === 12, "3.1.2 must begin with a twelve-candy assortment.");
  check(!/Animals section|Plants section|Fungi section|Protists|Paramecium/i.test(await page.locator(".sorting-game").innerText()), "3.1.2 still exposes later formal-group knowledge.");
  const classificationSound = page.locator('[data-control-id="GAME-AUDIO:3.1.2"]');
  check(await classificationSound.getAttribute("aria-pressed") === "false", "3.1.2 sound must start on.");

  const candyRounds = {
    size: [["mini-mint", "small"], ["jumbo-lollipop", "large"], ["lemon-drop", "small"], ["marshmallow", "large"], ["choc-button", "small"], ["liquorice-stick", "large"]],
    colour: [["jumbo-lollipop", "red"], ["raspberry-chew", "red"], ["sour-strap", "yellow"], ["lemon-drop", "yellow"], ["mini-mint", "green"], ["apple-rope", "green"]],
    shape: [["jumbo-lollipop", "round"], ["lemon-drop", "round"], ["sour-strap", "long"], ["apple-rope", "long"], ["gummy-ring", "ring"], ["peach-ring", "ring"]],
    taste: [["sour-strap", "sour"], ["lemon-drop", "sour"], ["apple-rope", "sour"], ["peach-ring", "sour"], ["marshmallow", "sweet"], ["choc-button", "sweet"]],
  };
  const keyboardDrop = async (prefix, item, group) => {
    await page.locator(`[data-control-id="GAME-DRAG:3.1.2:${prefix}-${item}"]`).focus();
    await page.keyboard.press("Enter");
    await page.locator(`[data-control-id="GAME-DROP:3.1.2:${prefix}-${group}"]`).focus();
    await page.keyboard.press("Enter");
  };
  await keyboardDrop("candy-size", "mini-mint", "large");
  check(await page.locator(".placed-piece").count() === 0, "A wrong candy sort advanced progress.");
  for (const [round, placements] of Object.entries(candyRounds)) {
    for (const [item, group] of placements) {
      await keyboardDrop(`candy-${round}`, item, group);
    }
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:candy-next-${round}"]`).click();
  }

  for (const rule of ["colour", "shape", "holes"]) {
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:button-rule-${rule}"]`).check();
  }
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-check"]').click();

  const livingRounds = {
    size: [["ant", "smaller"], ["frog", "smaller"], ["kookaburra", "smaller"], ["dog", "larger"], ["cow", "larger"], ["gum-tree", "larger"]],
    shape: [["snake", "long"], ["snail", "compact"], ["goldfish", "compact"], ["mushroom", "compact"], ["sunflower", "spreading"], ["gum-tree", "spreading"]],
    habitat: [["dog", "land"], ["cow", "land"], ["goldfish", "water"], ["frog", "both"], ["duck", "both"], ["sunflower", "land"]],
    food: [["cow", "plant-food"], ["snail", "plant-food"], ["frog", "animal-food"], ["kookaburra", "animal-food"], ["sunflower", "makes-food"], ["gum-tree", "makes-food"]],
  };
  for (const [round, placements] of Object.entries(livingRounds)) {
    if (round !== "size") await page.locator(`[data-control-id="GAME-ACTION:3.1.2:living-rule-${round}"]`).click();
    for (const [item, group] of placements) {
      await keyboardDrop(`living-${round}`, item, group);
    }
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:living-next-${round}"]`).click();
  }
  for (const benefit of ["order", "identify", "compare", "communicate"]) {
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:benefit-${benefit}"]`).check();
  }
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:benefits-check"]').click();
  check(await page.getByRole("heading", { name: "One collection. Many useful lenses." }).isVisible(), "The complete 3.1.2 path did not finish.");
  check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "3.1.2 overflows at 320 px.");
  const classificationAxe = await new AxeBuilder({ page }).analyze();
  check(!classificationAxe.violations.some((item) => item.impact === "serious" || item.impact === "critical"), "3.1.2 has serious or critical accessibility violations.");

  const taxonomyUrl = new URL("play/3-1-3/", targetUrl).toString();
  await page.goto(taxonomyUrl, { waitUntil: "networkidle" });
  check(await page.getByRole("heading", { level: 1, name: "Taxonomy Lens: Kangaroo ID" }).isVisible(), "3.1.3 heading is missing.");
  check((await page.getByRole("region", { name: "Full syllabus outcome 3.1.3" }).innerText()).includes("kingdom, phylum, class, order, family, genus and species"), "The 3.1.3 page is missing its full syllabus outcome.");
  check(await page.locator(".taxonomy-specimen-deck .taxonomy-portrait").count() === 4, "3.1.3 must begin with four detailed animal portraits.");
  check((await page.locator(".taxonomy-portrait").first().evaluate((element) => getComputedStyle(element).backgroundImage)).includes("/LifeLens/images/taxonomy-atlas-v1.png"), "The taxonomy atlas is not loaded from the Pages release path.");
  const taxonomyAtlasResponse = await context.request.get(new URL("images/taxonomy-atlas-v1.png", targetUrl).toString());
  check(taxonomyAtlasResponse.ok() && Number(taxonomyAtlasResponse.headers()["content-length"] ?? 0) > 1_000_000, "The taxonomy atlas asset is missing or incomplete.");
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:rank-species"]').click();
  check(await page.locator('.taxonomy-nest li[data-built="true"]').count() === 0, "A wrong 3.1.3 rank advanced progress.");
  for (const rank of ["kingdom", "phylum", "class", "order", "family", "genus", "species"]) {
    const control = page.locator(`[data-control-id="GAME-ACTION:3.1.3:rank-${rank}"]`);
    await control.focus();
    await page.keyboard.press("Enter");
  }
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:start-path"]').click();
  for (const [rank, value] of [
    ["kingdom", "animalia"], ["phylum", "chordata"], ["class", "mammalia"], ["order", "diprotodontia"],
    ["family", "macropodidae"], ["genus", "macropus"], ["species", "macropus-giganteus"],
  ]) await page.locator(`[data-control-id="GAME-ACTION:3.1.3:path-${rank}-${value}"]`).click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:start-name"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-genus"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-epithet"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:stamp-name"]').click();
  check(await page.getByRole("heading", { name: "Seven nested ranks. One precise species name." }).isVisible(), "The complete 3.1.3 path did not finish.");
  check(await page.locator(".taxonomy-completion-copy li").count() === 7, "The completed 3.1.3 path does not retain all seven ranks.");
  check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "3.1.3 overflows at 320 px.");
  const taxonomyAxe = await new AxeBuilder({ page }).analyze();
  check(!taxonomyAxe.violations.some((item) => item.impact === "serious" || item.impact === "critical"), "3.1.3 has serious or critical accessibility violations.");
  check(errors.length === 0, `Unexpected browser errors: ${errors.join(" | ")}`);
  process.stdout.write(`Verified LifeLens GitHub Pages at ${targetUrl}\n`);
} finally {
  await browser.close();
  if (preview) preview.kill("SIGTERM");
}
