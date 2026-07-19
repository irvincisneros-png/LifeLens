import { describe, expect, it } from "vitest";
import {
  CURATED_MATRIX, compareEvidenceFingerprint, isCompareEvidenceResponse,
  validateBetweenClaim, validateCompareResponse, validateFeatureMatrix,
} from "@/src/science/classification/compare-engine";

const completeResponse = {
  matrix: CURATED_MATRIX,
  withinClaims: [
    { group: "mammals", feature: "hair-fur" },
    { group: "reptiles", feature: "body-scales" },
  ],
  betweenClaim: "body-covering-difference",
  conclusion: "Within each teaching group there is a supported similarity, while between groups the body-covering evidence is different.",
  uncertainty: "Unknown or not visible observations remain a limit and do not show that a feature is absent.",
} as const;

describe("classification comparison engine", () => {
  it("accepts all and only the five curated evidence states", () => {
    expect(validateFeatureMatrix(CURATED_MATRIX).valid).toBe(true);
    expect(validateFeatureMatrix({ ...CURATED_MATRIX, "common-wombat": { ...CURATED_MATRIX["common-wombat"], "hair-fur": "absent" as never } }).valid).toBe(false);
    expect(validateFeatureMatrix({ ...CURATED_MATRIX, "eastern-brown-snake": { ...CURATED_MATRIX["eastern-brown-snake"], "visible-limbs": "observed" } }).feedback.join(" ")).toMatch(/unknown\/not visible never means absent/i);
  });

  it("requires supported claims within and between groups, without phylogeny", () => {
    expect(validateCompareResponse(completeResponse).valid).toBe(true);
    expect(validateBetweenClaim("relatedness").valid).toBe(false);
    expect(validateCompareResponse({ ...completeResponse, conclusion: "Within groups are similar and between groups are different because they are closely related." }).valid).toBe(false);
    expect(validateCompareResponse({ ...completeResponse, withinClaims: [{ group: "mammals", feature: "hair-fur" }, { group: "mammals", feature: "hair-fur" }] }).valid).toBe(false);
  });

  it("rejects absence claims that contradict unknown or not-visible cells", () => {
    const result = validateCompareResponse({
      ...completeResponse,
      conclusion: "Within groups have similarities and between groups have differences because the snake has no limbs and wombats have no scales.",
      uncertainty: "Hair is absent from snakes, although unknown observations are a limit.",
    });
    expect(result.valid).toBe(false);
    expect(result.feedback.join(" ")).toMatch(/unknown\/not visible.*cannot be claimed absent/i);
  });

  it("rejects explicit does-not-have, missing and morphology absence variants for unknown features", () => {
    const result = validateCompareResponse({
      ...completeResponse,
      conclusion: "Within groups have similar features and between groups have differences: the snake does not have limbs, is legless, and scales are missing from wombats.",
      uncertainty: "Unknown or not visible observations remain a limit.",
    });
    expect(result.valid).toBe(false);
    expect(result.feedback.join(" ")).toMatch(/Eastern brown snake: limbs visible.*cannot be claimed absent/i);
    expect(result.feedback.join(" ")).toMatch(/Common wombat: body scales.*cannot be claimed absent/i);
  });

  it("strictly validates saved structural records and fingerprints canonical text", () => {
    expect(isCompareEvidenceResponse(completeResponse)).toBe(true);
    expect(isCompareEvidenceResponse({ ...completeResponse, extra: true })).toBe(false);
    expect(compareEvidenceFingerprint(completeResponse)).toBe(compareEvidenceFingerprint({ ...completeResponse, conclusion: `  ${completeResponse.conclusion.toUpperCase()} ` }));
  });
});
