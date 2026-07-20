import { expect, test, type Page } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const exactSort = [
  ["Dormant seed", "living"], ["Dormant brine shrimp cyst", "living"], ["Mineral crystal", "never-living"],
  ["Flame", "never-living"], ["Robot", "never-living"], ["Virus (extension)", "boundary"],
  ["Fresh mushroom", "living"], ["Live coral colony", "living"], ["Bacterium", "living"],
  ["Mint cutting", "living"], ["Deceased leaf", "once-living"], ["Moving vehicle", "never-living"],
] as const;

async function completeSort(page: Page) {
  for (const [label, classification] of exactSort) await page.getByLabel(`Classification for ${label}`).selectOption(classification);
}

async function passMisconceptionCheck(page: Page) {
  await page.getByLabel(/one clue that must be considered with a body of evidence/i).check();
  await page.getByLabel(/use life-cycle or population evidence/i).check();
  await page.getByLabel(/Unknown — not established/i).check();
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await expect(page.getByText(/All three shortcut ideas are corrected/i)).toBeVisible();
}

async function fillCoralCer(page: Page) {
  await page.getByLabel("Case for CER").selectOption("live-coral-colony");
  await page.locator('[data-control-id="LIVE-CER-CLAIM"]').fill("This qualified live coral colony is living.");
  await page.locator('[data-control-id="LIVE-CER-EVIDENCE:coral-polyps"]').check();
  await page.locator('[data-control-id="LIVE-CER-EVIDENCE:coral-waste"]').check();
  await page.getByLabel("Reasoning").fill("The colony has organised animal cells in its polyps, and coordinated waste removal demonstrates a second life process; together those observations support the living claim.");
  await page.getByLabel("Limitation").fill("One characteristic alone is not enough to decide whether something is living.");
}

test("living route has the complete rhythm, 12 qualified cases, boundary and route focus", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Open evidence for living things" })).toBeVisible();
  const primaryNavigation = page.getByRole("navigation", {
    name: "Primary navigation",
  });
  await primaryNavigation
    .getByRole("button", { name: "Investigations" })
    .click();
  await primaryNavigation
    .getByRole("link", { name: "Living things" })
    .click();
  await expect(page).toHaveURL(/\/living\/evidence$/);
  await expect(page).toHaveTitle("Evidence for living things | LifeLens");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Living-things learning rhythm" }).getByRole("link")).toHaveCount(7);
  await expect(page.locator(".life-characteristics [role=listitem]")).toHaveCount(7);
  await expect(page.getByLabel("Living-things cases").getByRole("button")).toHaveCount(12);
  await page.getByRole("button", { name: /Virus \(extension\)/ }).click();
  await expect(page.locator(".living-case-card")).toContainText(/only boundary\/extension case/i);
  await expect(page.locator(".living-case-card")).toContainText(/using host machinery/i);
  await expect(page.locator(".living-source-register li")).toHaveCount(21);
  await page.getByRole("navigation", { name: "Living-things learning rhythm" }).getByRole("link", { name: /Check/i }).click();
  await expect(page).toHaveURL(/#check$/);
  expect(pageErrors()).toEqual([]);
});

test("the exact 12-case sort checks, saves, deduplicates, persists and deletes with confirmation", async ({ page }) => {
  await page.goto("/living/evidence");
  await completeSort(page);
  await page.getByLabel("Classification for Moving vehicle").selectOption("living");
  await page.getByRole("button", { name: "Check complete case sort" }).click();
  await expect(page.getByText("11 of 12 supported")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save current complete sort" })).toBeDisabled();
  await page.getByLabel("Classification for Moving vehicle").selectOption("never-living");
  await page.getByRole("button", { name: "Check complete case sort" }).click();
  await expect(page.getByText("All 12 cases are supported")).toBeVisible();
  await page.getByRole("button", { name: "Save current complete sort" }).click();
  await expect(page.getByText(/Saved anonymous complete case-sort evidence/i)).toBeVisible();
  await page.getByRole("button", { name: "Save current complete sort" }).click();
  await expect(page.getByText(/already saved; no duplicate was added/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/1 current complete sort and 0 distinct valid CER records are saved/i)).toBeVisible();
  await page.getByRole("button", { name: "Delete saved living-things evidence" }).click();
  await expect(page.getByRole("button", { name: "Keep living-things evidence" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/1 current complete sort/i)).toBeVisible();
  await page.getByRole("button", { name: "Delete saved living-things evidence" }).click();
  await page.getByRole("button", { name: "Delete living-things evidence now" }).click();
  await expect(page.getByText(/Deleted saved 3.1.1 living-things evidence/i)).toBeVisible();
  await expect(page.getByText(/0 current complete sort and 0 distinct valid CER records are saved/i)).toBeVisible();
});

test("attempt-gated help retains provenance, worked reasoning locks saving, and full reset enables a fresh CER", async ({ page }) => {
  await page.goto("/living/evidence");
  const prompt = page.getByRole("button", { name: "Show prompt" });
  const hint = page.getByRole("button", { name: "Show hint" });
  const worked = page.getByRole("button", { name: /Show practice-only worked example/i });
  await expect(prompt).toBeDisabled(); await expect(hint).toBeDisabled(); await expect(worked).toBeDisabled();
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await expect(page.getByText(/incomplete response does not count as an attempt/i)).toBeVisible();
  await expect(prompt).toBeDisabled(); await expect(hint).toBeDisabled(); await expect(worked).toBeDisabled();
  await page.getByLabel("It proves the robot is living").check();
  await page.getByLabel("Yes, or it is not living").check();
  await page.getByLabel("Absent", { exact: true }).check();
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await expect(prompt).toBeEnabled(); await prompt.click();
  await expect(page.getByText(/Help recorded for this attempt:/i)).toContainText("prompt");
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await expect(hint).toBeEnabled(); await hint.click();
  await page.getByLabel("Case for CER").selectOption("live-coral-colony");
  await page.getByRole("button", { name: "Reset CER attempt" }).click();
  await expect(page.getByText(/Help recorded for this attempt:/i)).toContainText("hint");
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await expect(worked).toBeEnabled(); await worked.click();
  await expect(page.getByText(/Practice-only worked reasoning/i)).toBeVisible();
  await passMisconceptionCheck(page);
  await fillCoralCer(page);
  await page.getByRole("button", { name: "Check CER" }).click();
  await expect(page.getByText(/worked example was revealed/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save valid non-virus CER" })).toBeDisabled();
  await page.getByRole("button", { name: /Reset the full activity for a fresh independent attempt/i }).click();
  await expect(page.getByText(/Help recorded for this attempt:/i)).toContainText("none");
  await expect(page.getByText(/Practice-only worked reasoning/i)).toHaveCount(0);

  await passMisconceptionCheck(page);
  await fillCoralCer(page);
  await page.getByLabel("Limitation").fill("One clue is not enough to decide life, but movement alone proves it is living.");
  await page.getByRole("button", { name: "Check CER" }).click();
  await expect(page.getByText(/limitation retracts its own caution/i)).toBeVisible();
  await page.getByLabel("Limitation").fill("One characteristic alone is not enough to decide whether something is living.");
  await page.getByRole("button", { name: "Check CER" }).click();
  await expect(page.getByText("CER is supported")).toBeVisible();
  await page.getByLabel("It proves the robot is living").check();
  await expect(page.getByRole("button", { name: "Save valid non-virus CER" })).toBeDisabled();
  await expect(page.getByText("CER is supported")).toHaveCount(0);
  await page.getByLabel(/one clue that must be considered with a body of evidence/i).check();
  await page.getByRole("button", { name: "Check these ideas" }).click();
  await page.getByRole("button", { name: "Check CER" }).click();
  await page.getByRole("button", { name: "Save valid non-virus CER" }).click();
  await expect(page.getByText(/Saved anonymous non-virus CER evidence/i)).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem("lifelens:v1:living-evidence"));
  expect(stored).toContain('"supportUsed":"none"');
});

test("copied and unknown-as-absence CER reasoning receives semantic rejection", async ({ page }) => {
  await page.goto("/living/evidence");
  await page.getByLabel("Case for CER").selectOption("live-coral-colony");
  await page.locator('[data-control-id="LIVE-CER-CLAIM"]').fill("This qualified live coral colony is living.");
  await page.locator('[data-control-id="LIVE-CER-EVIDENCE:coral-polyps"]').check();
  await page.locator('[data-control-id="LIVE-CER-EVIDENCE:coral-waste"]').check();
  const copied = await page.locator(".evidence-picker label").evaluateAll((labels) => labels.filter((label) => (label.querySelector("input") as HTMLInputElement).checked).map((label) => label.querySelector("span")?.textContent ?? "").join(" "));
  await page.getByLabel("Reasoning").fill(`${copied} Therefore these observations support the living claim.`);
  await page.getByLabel("Limitation").fill("One characteristic alone is not enough to decide whether something is living.");
  await page.getByRole("button", { name: "Check CER" }).click();
  await expect(page.getByText(/Paraphrase the evidence in your own words/i)).toBeVisible();
  await page.getByLabel("Reasoning").fill("There is unknown evidence, so that characteristic is absent. The colony still has animal polyps and removes waste, therefore these observations together support a living classification.");
  await page.getByRole("button", { name: "Check CER" }).click();
  await expect(page.getByText(/Unknown or unobserved evidence is not evidence of absence/i)).toBeVisible();
});

test("session-authoritative writes preserve stale local data and export failures stay honest", async ({ page }) => {
  await page.goto("/living/evidence");
  await completeSort(page);
  await page.getByRole("button", { name: "Check complete case sort" }).click();
  await page.getByRole("button", { name: "Save current complete sort" }).click();
  const staleLocal = await page.evaluate(() => localStorage.getItem("lifelens:v1:living-evidence"));
  expect(staleLocal).not.toBeNull();
  await page.evaluate(() => {
    sessionStorage.setItem("lifelens:v2:progress-evidence:session-authoritative", "true");
    sessionStorage.setItem("lifelens:v1:living-evidence:session", JSON.stringify({ schema: "lifelens.living-evidence", version: 1, applicationVersion: "1.0.0-stage.4", updatedAt: new Date().toISOString(), records: [] }));
  });
  await page.reload();
  await expect(page.getByText(/0 current complete sort/i)).toBeVisible();
  await completeSort(page);
  await page.getByRole("button", { name: "Check complete case sort" }).click();
  await page.getByRole("button", { name: "Save current complete sort" }).click();
  await expect(page.locator(".progress-message")).toContainText(/browser session/i);
  expect(await page.evaluate(() => localStorage.getItem("lifelens:v1:living-evidence"))).toBe(staleLocal);
  await page.evaluate(() => { URL.createObjectURL = (() => { throw new Error("forced export failure"); }) as typeof URL.createObjectURL; });
  await page.getByRole("button", { name: "Export living-things evidence" }).click();
  await expect(page.getByText(/Export could not start/i)).toBeVisible();
  await page.getByRole("button", { name: "Delete saved living-things evidence" }).click();
  await page.getByRole("button", { name: "Delete living-things evidence now" }).click();
  await expect(page.getByText(/Deleted saved 3.1.1/i)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("lifelens:v1:living-evidence"))).toBe(staleLocal);
  await page.reload();
  await expect(page.getByText(/0 current complete sort/i)).toBeVisible();
});

test("persistent-storage failure falls back to the browser session without false durability", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, "localStorage", { configurable: true, get: () => { throw new Error("local unavailable"); } }); });
  await page.goto("/living/evidence");
  await completeSort(page);
  await page.getByRole("button", { name: "Check complete case sort" }).click();
  await page.getByRole("button", { name: "Save current complete sort" }).click();
  await expect(page.locator(".progress-message")).toContainText(/browser session/i);
  await expect(page.locator(".storage-warning-inline")).toContainText(/export it before closing LifeLens/i);
  await page.reload();
  await expect(page.getByText(/1 current complete sort/i)).toBeVisible();
});

test("living route remains keyboard-reachable without page-level horizontal loss across the viewport and zoom matrix", async ({ page }) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/living/evidence");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    await page.getByRole("button", { name: /Dormant seed/i }).focus();
    await expect(page.getByRole("button", { name: /Dormant seed/i })).toBeFocused();
  }
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/living/evidence");
  await page.evaluate(() => { document.body.style.zoom = "2"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await expect(page.getByRole("button", { name: "Check complete case sort" })).toBeVisible();
});
