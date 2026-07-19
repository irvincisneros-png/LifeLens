import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "@/src/app/version";
import { exposedRoutes } from "@/src/app/route-manifest";

describe("release-candidate offline contract", () => {
  it("uses a new cache identity and precaches all released routes including explore", () => {
    const worker = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");
    expect(worker).toContain(`APP_VERSION = "${APP_VERSION}"`);
    expect(worker).toContain(
      "CACHE_VERSION = `lifelens-shell-${APP_VERSION}-v23`",
    );
    expect(worker).toContain('"/living/evidence"');
    expect(worker).toContain('"/cells/theory-scale"');
    expect(worker).toContain('"/cells/compare"');
    expect(worker).toContain('"/cells/organelles"');
    expect(worker).toContain('"/cells/processes"');
    expect(worker).toContain('"/classify/purpose"');
    expect(worker).toContain('"/classify/compare"');
    expect(worker).toContain('"/classify/keys"');
    expect(worker).toContain('"/classify/taxonomy"');
    expect(worker).toContain('"/dossier"');
    expect(worker).toContain('"/explore"');
    expect(worker).toContain('"/progress"');
    for (const route of exposedRoutes)
      expect(worker).toContain(`"${route.path}"`);
    expect(worker).not.toContain("lifelens-shell-v7");
  });

  it("declares real any-purpose and maskable install icons with matching PNG dimensions", () => {
    const manifest = JSON.parse(
      readFileSync(join(process.cwd(), "public/manifest.webmanifest"), "utf8"),
    ) as {
      icons?: { src: string; sizes: string; type: string; purpose: string }[];
    };
    expect(manifest.icons).toEqual([
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ]);
    for (const icon of manifest.icons ?? []) {
      const bytes = readFileSync(
        join(process.cwd(), "public", icon.src.slice(1)),
      );
      expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
      expect(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`).toBe(
        icon.sizes,
      );
    }
    const worker = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");
    for (const icon of manifest.icons ?? [])
      expect(worker).toContain(`"${icon.src}"`);
  });
});
