import type { Page } from "@playwright/test";

export function failOnUnexpectedPageErrors(page: Page) {
  const errors: string[] = [];
  let cancelledLearningMapRequests = 0;
  page.on("pageerror", (error) => {
    const expectedCancelledWebKitPrefetch =
      /\.rsc\?_rsc=.*due to access control checks/i.test(error.message);
    if (!expectedCancelledWebKitPrefetch) {
      errors.push(`pageerror: ${error.message}`);
    }
  });
  page.on("console", (message) => {
    const expectedNotFoundRscBoundary =
      /\[vinext\] Initial RSC fetch returned 404 after reload/.test(
        message.text(),
      ) && ["/not-a-route", "/classify"].includes(
        new URL(page.url()).pathname,
      );
    if (
      message.type() === "error" &&
      !/Failed to load resource: the server responded with a status of 404/.test(
        message.text(),
      ) &&
      !expectedNotFoundRscBoundary
    ) {
      errors.push(`console.error: ${message.text()}`);
    }
  });
  page.on("requestfailed", (request) => {
    const url = request.url();
    const expectedCancelledPrefetch =
      url.includes(".rsc") &&
      url.includes("_rsc") &&
      /ERR_ABORTED|cancelled/i.test(request.failure()?.errorText ?? "");
    const expectedCancelledWorkerUpdate =
      url.endsWith("/sw.js") && /cancelled/i.test(request.failure()?.errorText ?? "");
    const expectedCancelledNavigationAsset =
      /ERR_ABORTED|cancelled/i.test(request.failure()?.errorText ?? "") &&
      (url.endsWith("/manifest.webmanifest") ||
        url.includes("/specimens/") ||
        /(?:\/|%2F)images(?:\/|%2F)learning-map(?:\/|%2F)/i.test(url));
    const cancelledLearningMapAsset =
      /ERR_ABORTED|cancelled/i.test(request.failure()?.errorText ?? "") &&
      /(?:\/|%2F)images(?:\/|%2F)learning-map(?:\/|%2F)/i.test(url);
    if (cancelledLearningMapAsset) cancelledLearningMapRequests += 1;
    if (
      !url.endsWith("/favicon.ico") &&
      !expectedCancelledPrefetch &&
      !expectedCancelledWorkerUpdate &&
      !expectedCancelledNavigationAsset
    ) {
      errors.push(`requestfailed: ${request.method()} ${url} ${request.failure()?.errorText ?? ""}`);
    }
  });
  return () => {
    let remainingCancelledImageErrors = cancelledLearningMapRequests;
    return errors.filter((error) => {
      if (
        remainingCancelledImageErrors > 0 &&
        /^pageerror: TypeError: Load failed$/.test(error)
      ) {
        remainingCancelledImageErrors -= 1;
        return false;
      }
      return true;
    });
  };
}
