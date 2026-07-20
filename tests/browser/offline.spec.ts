import { expect, test } from "@playwright/test";

test("one successful warm load makes released route code available for offline checking and local saving", async ({
  page,
  context,
  browserName,
}) => {
  test.setTimeout(60_000);
  test.skip(
    browserName === "webkit",
    "WebKit service-worker automation is covered by route smoke; Safari requires manual sign-off.",
  );
  await page.goto("/");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Released learning routes ready offline" }),
  ).toBeVisible({
    timeout: 45_000,
  });

  // Do not visit the activity before disconnecting. This proves the release
  // worker cached the emitted route code, rather than relying on a prior
  // network visit to this route.
  await context.setOffline(true);
  const offlinePage = await context.newPage();
  await offlinePage.goto("/cells/compare");
  await expect(offlinePage.getByRole("heading", { level: 1 })).toContainText(
    "Compare plant and animal cell models",
  );

  await offlinePage.getByLabel("Cell membrane placement").selectOption("plant");
  await offlinePage
    .getByRole("button", { name: "Check structure identification" })
    .click();
  await expect(
    offlinePage.getByText("Revise the listed structure placements"),
  ).toBeVisible();

  for (const [label, placement] of [
    ["Cell membrane placement", "both"],
    ["Cytoplasm placement", "both"],
    ["Nucleus containing DNA placement", "both"],
    ["Mitochondria placement", "both"],
    ["Cell wall placement", "plant"],
    ["Chloroplast placement", "plant"],
    ["Large central vacuole placement", "plant"],
  ] as const) {
    await offlinePage.getByLabel(label).selectOption(placement);
  }
  await offlinePage
    .getByRole("button", { name: "Check structure identification" })
    .click();
  const save = offlinePage.getByRole("button", {
    name: "Save structure evidence",
  });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(
    offlinePage.getByText("Saved anonymous structure-identification evidence", {
      exact: false,
    }),
  ).toBeVisible();

  await offlinePage.goto("/progress");
  await expect(offlinePage.getByRole("heading", { level: 1 })).toContainText(
    "Progress from released activities",
  );
  await expect(
    offlinePage.locator(".progress-card").filter({ hasText: "Shared cell structures" }),
  ).toContainText("secure");
  await context.setOffline(false);
});

test("service-worker-unavailable state is accurate and does not block online use", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "serviceWorker", {
      configurable: true,
      get: () => undefined,
    });
  });
  await page.goto("/");
  await expect(
    page.getByText("Offline installation is unavailable in this browser"),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("registration failure is honest and retry remains keyboard operable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const serviceWorker = {
      register: () => Promise.reject(new Error("forced registration failure")),
      ready: Promise.reject(new Error("forced ready failure")),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      controller: null,
    };
    Object.defineProperty(Navigator.prototype, "serviceWorker", {
      configurable: true,
      get: () => serviceWorker,
    });
  });
  await page.goto("/");
  const retry = page.getByRole("button", { name: "Retry offline setup" });
  await expect(retry).toBeVisible();
  await retry.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Offline setup did not finish")).toBeVisible();
});

test("supported install prompt appears conditionally and reports dismissal", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === "webkit",
    "WebKit does not expose the Chromium beforeinstallprompt capability.",
  );
  await page.goto("/");
  await expect(page.locator("[data-pwa-controls-ready]")).toHaveAttribute(
    "data-pwa-controls-ready",
    "true",
  );
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, {
      prompt: async () => undefined,
      userChoice: Promise.resolve({ outcome: "dismissed", platform: "test" }),
    });
    window.dispatchEvent(event);
  });
  const install = page.getByRole("button", { name: "Install LifeLens" });
  await expect(install).toBeVisible();
  await install.click();
  await expect(page.getByText("LifeLens was not installed")).toBeVisible();
  await expect(install).toHaveCount(0);
});

test("service-worker-enabled waiting update exposes tagged actions and can be postponed", async ({
  browser,
}) => {
  const context = await browser.newContext({ serviceWorkers: "allow" });
  const page = await context.newPage();
  try {
    await page.addInitScript(() => {
    const waiting = {
      state: "installed",
      addEventListener: () => undefined,
      postMessage: (message: { type?: string }, ports?: MessagePort[]) => {
        if (message.type === "CHECK_CACHE")
          ports?.[0]?.postMessage({ ready: true });
      },
    };
    const registration = {
      waiting,
      installing: null,
      active: waiting,
      addEventListener: () => undefined,
    };
    const serviceWorker = {
      register: () => Promise.resolve(registration),
      ready: Promise.resolve(registration),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      controller: waiting,
    };
    Object.defineProperty(Navigator.prototype, "serviceWorker", {
      configurable: true,
      get: () => serviceWorker,
    });
    });
    await page.goto("/");
    const update = page.getByRole("button", { name: "Update LifeLens" });
    await expect(update).toBeVisible();
    await update.click();
    const dialog = page.getByRole("dialog", {
      name: "Apply the new LifeLens version?",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      /local anonymous learning evidence remain on this device/i,
    );
    await expect(dialog.getByRole("button", { name: "Apply update" })).toHaveAttribute(
      "data-control-id",
      "PWA-UPDATE-APPLY",
    );
    await expect(dialog.getByRole("button", { name: "Not now" })).toHaveAttribute(
      "data-control-id",
      "PWA-UPDATE-POSTPONE",
    );
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(update).toBeFocused();
  } finally {
    await context.close();
  }
});
