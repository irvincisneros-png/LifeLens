import { describe, expect, it } from "vitest";
import {
  aboutAnchors,
  exposedRoutes,
  isExposedPath,
  routeFor,
} from "@/src/app/route-manifest";

describe("release route manifest", () => {
  it("exposes only the completed Stage 1–6 routes", () => {
    expect(exposedRoutes.map((route) => route.path)).toEqual([
      "/",
      "/microscope",
      "/microscope/drawing",
      "/living/evidence",
      "/investigations/prepared-slides",
      "/habitat/investigate",
      "/cells/theory-scale",
      "/cells/compare",
      "/cells/organelles",
      "/cells/processes",
      "/cells/specialisation",
      "/cells/organisation",
      "/classify/purpose",
      "/classify/compare",
      "/classify/keys",
      "/classify/taxonomy",
      "/dossier",
      "/practice",
      "/mastery",
      "/explore",
      "/progress",
      "/teacher",
      "/about",
    ]);
    expect(
      exposedRoutes.every((route) => route.releaseStatus === "complete"),
    ).toBe(true);
    expect(
      exposedRoutes.find((route) => route.path === "/microscope")?.stage,
    ).toBe(2);
  });

  it("recognises completed classification and evidence-progress routes", () => {
    expect(isExposedPath("/microscope")).toBe(true);
    expect(isExposedPath("/microscope/drawing")).toBe(true);
    expect(routeFor("/living/evidence")?.stage).toBe(4);
    expect(routeFor("/cells/theory-scale")?.stage).toBe(5);
    expect(routeFor("/cells/compare")?.stage).toBe(5);
    expect(routeFor("/cells/organelles")?.stage).toBe(5);
    expect(routeFor("/cells/processes")?.stage).toBe(5);
    expect(routeFor("/cells/specialisation")?.stage).toBe(5);
    expect(routeFor("/cells/organisation")?.stage).toBe(5);
    expect(routeFor("/investigations/prepared-slides")?.stage).toBe(5);
    expect(isExposedPath("/classify/purpose")).toBe(true);
    expect(isExposedPath("/classify/compare")).toBe(true);
    expect(isExposedPath("/classify/keys")).toBe(true);
    expect(routeFor("/classify/taxonomy")?.stage).toBe(4);
    expect(routeFor("/dossier")?.stage).toBe(5);
    expect(routeFor("/practice")?.stage).toBe(6);
    expect(routeFor("/mastery")?.stage).toBe(6);
    expect(routeFor("/explore")?.stage).toBe(6);
    expect(isExposedPath("/progress")).toBe(true);
    expect(routeFor("/teacher")?.stage).toBe(2);
  });

  it("provides stable, unique About anchors", () => {
    expect(aboutAnchors.map((anchor) => anchor.id)).toEqual([
      "sources",
      "limitations",
      "accessibility",
      "privacy",
    ]);
    expect(new Set(aboutAnchors.map((anchor) => anchor.id)).size).toBe(
      aboutAnchors.length,
    );
  });
});
