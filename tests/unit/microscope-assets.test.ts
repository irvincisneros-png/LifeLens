import { describe, expect, it } from "vitest";
import { microscopeAssetRecords, microscopeSlides } from "@/src/data/microscope-assets";
import { validateMicroscopeAsset, validateMicroscopeSlide } from "@/src/science/microscope/asset-validation";

describe("microscope evidence assets", () => {
  it("provides each required specimen group with complete non-generated provenance", () => {
    expect(new Set(microscopeSlides.map((slide) => slide.specimenGroup))).toEqual(
      new Set(["plant", "animal", "fungal", "bacterial", "single-celled eukaryote"]),
    );
    for (const record of microscopeAssetRecords) {
      expect(validateMicroscopeAsset(record).success).toBe(true);
      expect(record.generated).toBe(false);
      expect(record.role).toBe("authentic micrograph");
    }
    for (const slide of microscopeSlides) expect(validateMicroscopeSlide(slide).success).toBe(true);
  });

  it("rejects non-finite or out-of-range scientific state at the schema boundary", () => {
    const source = microscopeSlides[0];
    expect(validateMicroscopeSlide({ ...source, focalPlanes: [Number.NaN] }).success).toBe(false);
    expect(validateMicroscopeSlide({ ...source, focalPlanes: [Infinity] }).success).toBe(false);
    expect(validateMicroscopeSlide({ ...source, target: { x: -0.01, y: 0.5 } }).success).toBe(false);
    expect(validateMicroscopeSlide({ ...source, startStage: { x: 0.5, y: Infinity } }).success).toBe(false);
    expect(validateMicroscopeSlide({ ...source, startFocus: "0.5" }).success).toBe(false);
  });

  it("rejects generated or incomplete evidence records", () => {
    const source = microscopeAssetRecords[0];
    expect(validateMicroscopeAsset({ ...source, generated: true }).success).toBe(false);
    expect(validateMicroscopeAsset({ ...source, originalSha256: "" }).success).toBe(false);
    expect(validateMicroscopeAsset({ ...source, licence: "" }).success).toBe(false);
    expect(validateMicroscopeAsset({ ...source, scienceTeacherReview: "invented" }).success).toBe(false);
  });

  it("keeps uncalibrated assets qualitative and retains one explicit scale practice asset", () => {
    expect(microscopeSlides.filter((slide) => slide.calibration.status === "qualitative")).toHaveLength(5);
    expect(microscopeSlides.filter((slide) => slide.calibration.status === "calibrated")).toHaveLength(1);
  });
});
