import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "@/src/app/version";
import { createEnvelope } from "@/src/science/classification/evidence-store";
import { createPreferenceEnvelope } from "@/src/persistence/schemas";

describe("application build identity", () => {
  it("aligns package, preferences, evidence and service-worker metadata", () => {
    const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
    expect(packageJson.version).toBe(APP_VERSION);
    expect(createEnvelope([]).applicationVersion).toBe(APP_VERSION);
    expect(createPreferenceEnvelope({ reduceMotion: false, lowGraphics: false, textSize: "default" }).applicationVersion).toBe(APP_VERSION);
    expect(readFileSync("public/sw.js", "utf8")).toContain(`APP_VERSION = "${APP_VERSION}"`);
  });
});
