import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parsePreferenceImport } from "@/src/persistence/schemas";
import { parseProgressImport } from "@/src/progress/evidence";

const fromRoot = (path: string) => readFileSync(`${process.cwd()}/${path}`, "utf8");

describe("pre-release examples", () => {
  it("keeps the anonymous empty progress example importable", () => {
    const imported = parseProgressImport(
      fromRoot("release/examples/anonymous-progress-empty-v5.json"),
    );

    expect(imported).toMatchObject({
      source: "progress",
      bundle: {
        microscope: [],
        classification: [],
        living: [],
        cells: [],
        preparedSlides: [],
        dossier: [],
      },
    });
  });

  it("keeps the default preference example importable", () => {
    expect(
      parsePreferenceImport(fromRoot("release/examples/preferences-default-v1.json")),
    ).toMatchObject({
      schema: "lifelens.preferences",
      version: 1,
      data: { reduceMotion: false, lowGraphics: false, textSize: "default" },
    });
  });

  it("labels the print reference as a blank, non-attesting example", () => {
    const example = fromRoot("release/print-examples/progress-summary-blank.html");
    expect(example).toContain("Blank anonymous example.");
    expect(example).toContain("Outcome 3.1.7 is deliberately absent.");
    expect(example).toContain("Teacher-supervised prepared slides");
  });
});
