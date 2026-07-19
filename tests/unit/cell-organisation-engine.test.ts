import { describe, expect, it } from "vitest";
import { CELL_HIERARCHIES, assessOrganisationHierarchy, createOrganisationHierarchyResponse } from "@/src/science/cells/organisation-engine";

const explanation = "A specialised cell belongs to a tissue of similar cells. That tissue contributes to an organ such as the brain, root, leaf, stem or biceps. Organs work in an organ system, and systems contribute to a human or flowering-plant organism. An organelle is inside a cell, while a tissue is not an organ.";

describe("cellular organisation evidence", () => {
  it("accepts only declared chains with level distinctions and excludes red blood cells", () => {
    for (const item of CELL_HIERARCHIES) expect(assessOrganisationHierarchy({ caseId: item.caseId, chain: item.chain, explanation }).ok).toBe(true);
    expect(assessOrganisationHierarchy({ caseId: "mature-rbc", chain: ["mature mammalian red blood cell", "blood", "heart", "circulatory system", "human"], explanation }).ok).toBe(false);
    const item = CELL_HIERARCHIES[0]!;
    expect(createOrganisationHierarchyResponse(item.caseId, item.chain, explanation).caseId).toBe(item.caseId);
    const falseExplanation = "An organelle is a cell, not an organ. A tissue is not an organ. A cell joins tissue and organ, then an organ system and an organism such as a human.";
    expect(assessOrganisationHierarchy({ caseId: item.caseId, chain: item.chain, explanation: falseExplanation }).issues).toContain("explanation");
  });

  it("rejects reverse organelle claims while accepting consists wording", () => {
    const item = CELL_HIERARCHIES[0]!;
    const falseExplanation = "A cell is an organelle. An organelle is inside a cell. A tissue consists of similar cells. A tissue contributes to an organ such as biceps, organs work in the muscular system, and this contributes to a human organism.";
    expect(assessOrganisationHierarchy({ caseId: item.caseId, chain: item.chain, explanation: falseExplanation }).issues).toContain("explanation");
    expect(assessOrganisationHierarchy({ caseId: item.caseId, chain: item.chain, explanation: falseExplanation.replace("A cell is an organelle. ", "") }).ok).toBe(true);
  });
});
