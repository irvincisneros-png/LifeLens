import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";

test.use({ serviceWorkers: "block" });

test("practice controls exactly match the exposed manifest and remain narrow at 320px", async ({
  page,
}) => {
  await page.goto("/practice");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Practice science ideas/i,
  );
  const expected = exposedControls
    .filter((entry) => entry.route === "/practice")
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("main [data-control-id]")
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-control-id")!).sort(),
    );
  expect(actual.filter((id) => !id.startsWith("CONTEXT-LINK:"))).toEqual(
    expected,
  );
  expect(
    actual
      .filter((id) => id.startsWith("CONTEXT-LINK:"))
      .every((id) =>
        exposedControls.some(
          (entry) => entry.familyId === id.split(":", 1)[0],
        ),
      ),
  ).toBe(true);
  await page.setViewportSize({ width: 320, height: 900 });
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("false answer feedback, help locks, reload and scope boundaries stay honest", async ({
  page,
}) => {
  await page.goto("/practice");
  await expect(page.getByRole("button", { name: "Show hint" })).toBeDisabled();
  await page.getByRole("radio", { name: /Anything that moves/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(
    page.getByText(/Not yet\. Movement can be caused/i),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Show hint" })).toBeEnabled();
  await page.reload();
  await expect(page.getByText(/1 saved local attempt/i)).toBeVisible();
  await expect(page.getByText(/3\.1\.7.*explicitly deferred/i)).toBeVisible();
  await expect(page.getByText(/3\.2\.7.*evidence-only/i)).toBeVisible();
  await expect(page.getByText(/never become Progress evidence/i)).toBeVisible();
});

test("storage fallback is session-only and deletion is confirmed", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new Error("local blocked");
      },
    }),
  );
  await page.goto("/practice");
  await page.getByRole("radio", { name: /Anything that moves/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: /browser session/i }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Delete saved practice attempts" })
    .click();
  await expect(
    page.getByRole("dialog", { name: /Delete saved local practice attempts/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep attempts" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page
    .getByRole("button", { name: "Delete saved practice attempts" })
    .click();
  await page.getByRole("button", { name: "Delete attempts" }).click();
  await expect(
    page.getByRole("button", { name: "Delete saved practice attempts" }),
  ).toBeDisabled();
  await page.reload();
  await expect(page.getByText(/0 saved local attempts/i)).toBeVisible();
});

test("keyboard mode traversal and question cycling use the selected outcome", async ({
  page,
}) => {
  await page.goto("/practice");
  const guided = page.getByRole("radio", { name: /Guided/i });
  await guided.focus();
  await page.keyboard.press("Space");
  await expect(guided).toBeChecked();
  await page.getByLabel(/Released outcome/).selectOption("3.2.6");
  await expect(
    page.getByText(/Photosynthesis uses carbon dioxide/i),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText(/learner reverses the reactants/i)).toBeVisible();
});

test("total storage failure still clears current-tab practice attempts honestly", async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage"] as const) {
      Object.defineProperty(window, key, {
        configurable: true,
        get: () => {
          throw new Error(`${key} blocked`);
        },
      });
    }
  });
  await page.goto("/practice");
  await page.getByRole("radio", { name: /Anything that moves/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page
    .getByRole("button", { name: "Delete saved practice attempts" })
    .click();
  await page.getByRole("button", { name: "Delete attempts" }).click();
  await expect(
    page.getByRole("button", { name: "Delete saved practice attempts" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("alert").filter({ hasText: /in-tab practice attempts/i }),
  ).toContainText(
    /in-tab practice attempts were cleared.*may return after reload/i,
  );
});
