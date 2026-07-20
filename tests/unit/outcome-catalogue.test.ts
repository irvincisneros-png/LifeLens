import { describe, expect, it } from "vitest";
import { releasedOutcomeCatalogue, releasedOutcomeCodes } from "@/src/outcomes/catalogue";
import { teacherOutcomeCoverage } from "@/src/teacher/released-route-board";

const expectedCodes = [
  "3.1.1", "3.1.2", "3.1.3", "3.1.4", "3.1.5", "3.1.6",
  "3.2.1", "3.2.2", "3.2.3", "3.2.4", "3.2.5", "3.2.6", "3.2.7",
  "3.2.8", "3.2.9", "3.2.10", "3.2.11", "3.3.1",
] as const;

describe("public outcome mini-game catalogue", () => {
  it("maps every released or review-required outcome to one stable play URL", () => {
    expect(releasedOutcomeCodes).toEqual(expectedCodes);
    expect(releasedOutcomeCatalogue).toHaveLength(18);
    expect(new Set(releasedOutcomeCatalogue.map((item) => item.playPath)).size).toBe(18);
    for (const item of releasedOutcomeCatalogue) {
      expect(item.playPath).toBe(`/play/${item.code.replaceAll(".", "-")}`);
      expect(item.gameTitle.trim()).not.toBe("");
      expect(item.deepPath).toMatch(/^\//);
      expect(item.boundary.trim()).not.toBe("");
    }
  });

  it("keeps deferred 3.1.7 absent from the public and Teacher catalogues", () => {
    expect(JSON.stringify(releasedOutcomeCatalogue)).not.toContain("3.1.7");
    expect(JSON.stringify(teacherOutcomeCoverage)).not.toContain("3.1.7");
  });

  it("drives the Teacher launcher from the same student play catalogue", () => {
    expect(teacherOutcomeCoverage.map((item) => ({ code: item.code, playPath: item.playPath }))).toEqual(
      releasedOutcomeCatalogue.map((item) => ({ code: item.code, playPath: item.playPath })),
    );
  });
});
