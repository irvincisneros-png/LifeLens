import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";
import { exposedRoutes } from "../../src/app/route-manifest";
import { releasedOutcomeCatalogue } from "../../src/outcomes/catalogue";

test.setTimeout(90_000);

type RenderedControl = Readonly<{
  controlId: string;
  accessibleName: string;
}>;

type UntaggedInteractive = Readonly<{
  tag: string;
  accessibleName: string;
  href: string;
  exemption: string | null;
}>;

const releasedControlRoutes = [
  ...exposedRoutes.map((route) => route.path),
  ...releasedOutcomeCatalogue.map((outcome) => outcome.playPath),
];

const inverseControlExemptionPolicy = [
  "learning-rhythm anchor: nav.rhythm-nav or nav.living-rhythm with an in-page href",
  "external source citation: absolute http(s) href with target=_blank and rel~=noreferrer",
] as const;

test("every rendered released-route control has one manifest entry and a usable accessible name", async ({
  browser,
}) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  const reconciliationProblems: string[] = [];

  try {
    for (const path of releasedControlRoutes) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      const rendered = await page
        .locator("[data-control-id]")
        .evaluateAll((elements): RenderedControl[] => {
        const normalise = (value: string) => value.replace(/\s+/g, " ").trim();
        const accessibleNameFor = (element: Element): string => {
          const ariaLabel = element.getAttribute("aria-label");
          if (ariaLabel) return normalise(ariaLabel);
          const labelledBy = element.getAttribute("aria-labelledby");
          if (labelledBy) {
            const text = labelledBy
              .split(/\s+/)
              .map((id) => element.ownerDocument.getElementById(id)?.textContent ?? "")
              .join(" ");
            if (text) return normalise(text);
          }
          if (
            element instanceof HTMLInputElement ||
            element instanceof HTMLSelectElement ||
            element instanceof HTMLTextAreaElement
          ) {
            const labels = Array.from(element.labels ?? [])
              .map((label) => label.textContent ?? "")
              .join(" ");
            if (labels) return normalise(labels);
          }
          const text = (element as HTMLElement).innerText || element.textContent || "";
          return normalise(text);
        };
        return elements.map((element) => ({
          controlId: element.getAttribute("data-control-id") ?? "",
          accessibleName: accessibleNameFor(element),
        }));
        });
      const ids = rendered.map((control) => control.controlId);
      const manifestRoute = path.startsWith("/play/") ? "/play" : path;

      const duplicateIds = [
        ...new Set(ids.filter((id, index) => ids.indexOf(id) !== index)),
      ];
      if (duplicateIds.length > 0)
        reconciliationProblems.push(
          `${path} repeats data-control-id values: ${duplicateIds.join(", ")}`,
        );
      for (const control of rendered) {
        const manifest = exposedControls.find(
          (entry) =>
            (entry.route === manifestRoute || entry.route === "shell") &&
            (entry.controlId === control.controlId ||
              entry.familyId === control.controlId ||
              control.controlId.startsWith(`${entry.familyId}:`)),
        );
        if (!manifest)
          reconciliationProblems.push(
            `${path} has an unmanifested control ${control.controlId}`,
          );
        else if (manifest.route !== manifestRoute && manifest.route !== "shell")
          reconciliationProblems.push(
            `${control.controlId} is declared for ${manifest.route}, rendered on ${path}`,
          );
        if (!control.accessibleName)
          reconciliationProblems.push(
            `${path} control ${control.controlId} has no accessible name`,
          );
      }
    }
    expect(reconciliationProblems).toEqual([]);
  } finally {
    await context.close();
  }
});

test("every rendered interactive element is tagged or matches the documented narrow link exemption", async ({
  browser,
}) => {
  // This deliberately blocks service workers to keep this all-route sweep deterministic.
  // The conditional PWA update-dialog controls are covered in offline.spec.ts with
  // service workers enabled, rather than being incorrectly treated as absent here.
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  const untaggedProblems: string[] = [];

  try {
    for (const path of releasedControlRoutes) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      const untagged = await page
        .locator("button, a[href], input, select, textarea")
        .evaluateAll((elements): UntaggedInteractive[] => {
          const normalise = (value: string) => value.replace(/\s+/g, " ").trim();
          const accessibleNameFor = (element: Element): string => {
            const ariaLabel = element.getAttribute("aria-label");
            if (ariaLabel) return normalise(ariaLabel);
            const labelledBy = element.getAttribute("aria-labelledby");
            if (labelledBy) {
              const text = labelledBy
                .split(/\s+/)
                .map((id) => element.ownerDocument.getElementById(id)?.textContent ?? "")
                .join(" ");
              if (text) return normalise(text);
            }
            if (
              element instanceof HTMLInputElement ||
              element instanceof HTMLSelectElement ||
              element instanceof HTMLTextAreaElement
            ) {
              const labels = Array.from(element.labels ?? [])
                .map((label) => label.textContent ?? "")
                .join(" ");
              if (labels) return normalise(labels);
            }
            return normalise((element as HTMLElement).innerText || element.textContent || "");
          };
          const isVisible = (element: Element) => {
            const style = element.ownerDocument.defaultView?.getComputedStyle(element);
            const bounds = (element as HTMLElement).getBoundingClientRect();
            return style?.visibility !== "hidden" && style?.display !== "none" && bounds.width > 0 && bounds.height > 0;
          };
          return elements
            .filter((element) => isVisible(element) && !element.hasAttribute("data-control-id"))
            .map((element) => {
              const anchor = element instanceof HTMLAnchorElement ? element : null;
              const href = anchor?.getAttribute("href") ?? "";
              const rhythmAnchor =
                anchor?.matches('nav.rhythm-nav a[href^="#"], nav.living-rhythm a[href^="#"]') ?? false;
              const externalCitation =
                anchor?.matches('a[target="_blank"][rel~="noreferrer"]') &&
                /^https?:\/\//.test(href);
              return {
                tag: element.tagName.toLowerCase(),
                accessibleName: accessibleNameFor(element),
                href,
                exemption: rhythmAnchor
                  ? "learning-rhythm"
                  : externalCitation
                    ? "external-source-citation"
                    : null,
              };
            })
            .filter((control) => control.exemption === null);
        });
      for (const control of untagged) {
        untaggedProblems.push(
          `${path} has untagged ${control.tag} (${control.accessibleName || "no accessible name"})${
            control.href ? ` href=${control.href}` : ""
          }`,
        );
      }
    }
    expect(untaggedProblems, inverseControlExemptionPolicy.join("; ")).toEqual([]);
  } finally {
    await context.close();
  }
});
