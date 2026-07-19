import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

test("Mastery Challenge is a fixed local self-check with keyboard-operable representations", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/mastery");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Mastery challenge/i,
  );
  await page.getByRole("button", { name: "Start mastery challenge" }).click();
  await page
    .getByRole("radio", { name: /It may be alive while dormant/i })
    .check();
  await page.getByRole("button", { name: "Check response" }).click();
  await expect(page.locator(".feedback-success[role=status]")).toContainText(
    /not authenticated mastery, a grade/i,
  );
  await expect(page.getByText(/1 of 53 templates checked/i)).toBeVisible();
  await expect(
    page.getByText(/Correct\. living evidence is supported/i),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Show hint" })).toBeEnabled();
  for (let index = 0; index < 6; index += 1)
    await page.getByRole("button", { name: "Next question" }).click();
  await page.getByLabel("Next item").selectOption("kingdom");
  await page.getByRole("button", { name: "Add to sequence" }).click();
  await expect(page.locator("li").filter({ hasText: "kingdom" })).toBeVisible();
  await expect(page.getByText(/3\.1\.7 is explicitly deferred/i)).toBeVisible();
  expect(errors()).toEqual([]);
});

test("Mastery Challenge renders an evidence artefact before answering visual and data prompts", async ({
  page,
}) => {
  await page.goto("/mastery");
  await page.getByRole("button", { name: "Start mastery challenge" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText("Detached-leaf evidence diagram")).toBeVisible();
  await expect(
    page.getByText(/Non-visual equivalent: The released diagram records/i),
  ).toBeVisible();
  for (let index = 0; index < 7; index += 1)
    await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByRole("table", { name: "Two-path taxonomy table" })).toBeVisible();
});

test("Mastery Challenge has no horizontal overflow at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/mastery");
  await page.getByRole("button", { name: "Start mastery challenge" }).click();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
