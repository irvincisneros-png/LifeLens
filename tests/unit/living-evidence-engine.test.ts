import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  LIFE_EVIDENCE_CATEGORIES,
  LIVING_CASES,
  LIVING_PROVENANCE_SHA256,
  LIVING_REVIEW,
  LIVING_SOURCES,
  assessCaseSort,
  assessCer,
  createCaseSortEvidenceResponse,
  createCerEvidenceResponse,
  isCaseSortEvidenceResponse,
  isCerEvidenceResponse,
  type CerDraft,
} from "@/src/science/living/evidence-engine";

const correctSort = () => LIVING_CASES.map((item) => ({ caseId: item.id, classification: item.classification }));
const coralCer = (): CerDraft => ({
  caseId: "live-coral-colony",
  classification: "living",
  claim: "This qualified live coral colony is living.",
  evidenceIds: ["coral-polyps", "coral-waste"],
  reasoning: "The living polyps are organised as animal cells, and their waste removal shows coordinated life processes; therefore the observations together support the claim.",
  limitation: "One characteristic alone is not enough to decide whether something is living.",
  supportUsed: "none",
  workedExampleSeen: false,
});

describe("living-evidence provenance and engine", () => {
  it("pins the complete claim-level source artifact with human review pending", () => {
    const bytes = readFileSync("src/data/living-evidence-provenance.json");
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(LIVING_PROVENANCE_SHA256);
    expect(LIVING_REVIEW).toMatchObject({ checkedAt: "2026-07-17", reviewStatus: "pending", reviewedAt: null });
    expect(LIVING_CASES).toHaveLength(12);
    expect(new Set(LIVING_CASES.flatMap((item) => item.claims.map((claim) => claim.id))).size).toBe(42);
    const sourceIds = new Set(LIVING_SOURCES.map((source) => source.id));
    for (const item of LIVING_CASES) {
      expect(item.qualifier.length).toBeGreaterThan(30);
      for (const claim of item.claims) {
        expect(claim.sourceIds.length).toBeGreaterThan(0);
        expect(claim.sourceIds.every((id) => sourceIds.has(id))).toBe(true);
      }
    }
  });

  it("covers all seven required life characteristics plus the movement counterexample", () => {
    const categories = new Set(LIVING_CASES.flatMap((item) => item.claims.map((claim) => claim.category)));
    for (const category of ["cellular-organisation", "energy-use", "response", "growth-development", "reproduction-life-cycle", "waste-removal", "regulation"] as const) {
      expect(categories.has(category)).toBe(true);
      expect(LIVING_CASES.some((item) => item.claims.some((claim) => claim.category === category && claim.state === "present"))).toBe(true);
    }
    expect(LIFE_EVIDENCE_CATEGORIES).toContain("movement");
    expect(LIVING_CASES.find((item) => item.id === "viable-mint-cutting")?.claims).toEqual(expect.arrayContaining([
      expect.objectContaining({ category: "response", state: "present" }),
      expect.objectContaining({ category: "energy-use", state: "present" }),
    ]));
  });

  it("accepts only the exact complete 12-case sort and keeps virus as the sole boundary", () => {
    expect(LIVING_CASES.filter((item) => item.boundary).map((item) => item.id)).toEqual(["virus"]);
    expect(assessCaseSort(correctSort())).toMatchObject({ ok: true, correct: 12, issues: [] });
    expect(isCaseSortEvidenceResponse(createCaseSortEvidenceResponse(correctSort()))).toBe(true);
    expect(assessCaseSort(correctSort().slice(0, 11))).toMatchObject({ ok: false, issues: expect.arrayContaining(["wrong-count"]) });
    expect(assessCaseSort(correctSort().map((item) => item.caseId === "virus" ? { ...item, classification: "never-living" } : item))).toMatchObject({ ok: false, issues: expect.arrayContaining(["virus-not-boundary"]) });
    expect(assessCaseSort([...correctSort().slice(0, 11), correctSort()[0]])).toMatchObject({ ok: false, issues: expect.arrayContaining(["duplicate-case"]) });
  });

  it("requires a distinct valid non-virus CER with two supported evidence categories", () => {
    const draft = coralCer();
    expect(assessCer(draft)).toEqual({ ok: true, issues: [], messages: [] });
    const response = createCerEvidenceResponse(draft);
    expect(isCerEvidenceResponse(response)).toBe(true);
    expect(assessCer({ ...draft, caseId: "virus", classification: "boundary", evidenceIds: ["virus-acellular", "virus-host"] })).toMatchObject({ ok: false, issues: ["virus-boundary-only"] });
    expect(assessCer({ ...draft, evidenceIds: ["coral-polyps"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["evidence-count", "evidence-category-count"]) });
    expect(assessCer({ ...draft, evidenceIds: ["coral-polyps", "mint-growth"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["evidence-not-from-case"]) });
    expect(assessCer({ ...draft, limitation: "No limits." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["limitation-empty"]) });
    expect(assessCer({ ...draft, limitation: "This case is interesting and the answer is probably correct overall." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["limitation-boundary"]) });
    expect(assessCer({ ...draft, limitation: "One clue is not enough to decide life, but movement alone proves it is living." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["limitation-contradiction"]) });
    expect(assessCer({ ...draft, workedExampleSeen: true })).toMatchObject({ ok: false, issues: expect.arrayContaining(["worked-example-practice-only"]) });
    const hinted = createCerEvidenceResponse({ ...draft, supportUsed: "hint" });
    expect(hinted.supportUsed).toBe("hint");
    expect(isCerEvidenceResponse({ ...hinted, supportUsed: "worked" })).toBe(false);
  });

  it("rejects generic and named misconception reasoning", () => {
    expect(assessCer({ ...coralCer(), reasoning: "It is living because it moves." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["reasoning-too-short"]) });
    const seed: CerDraft = {
      caseId: "viable-dormant-seed", classification: "living",
      claim: "This viability-confirmed dormant seed is living.",
      evidenceIds: ["seed-cells", "seed-metabolism"],
      reasoning: "The seed is dead because dormancy means it is not alive, even though oxygen uptake and embryo cells were observed; therefore it is living.",
      limitation: "One characteristic alone is not enough to decide whether something is living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(seed)).toMatchObject({ ok: false, issues: expect.arrayContaining(["dormancy-means-dead"]) });
    expect(assessCer({ ...coralCer(), reasoning: "There is unknown evidence, so that characteristic is absent. The colony still has polyps and removes waste, therefore these facts support a living classification together." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["unknown-as-absence"]) });
    expect(assessCer({ ...coralCer(), reasoning: "This individual must reproduce to be alive, but its colony has animal polyps and waste removal; therefore the evidence supports living despite that rule." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["visible-reproduction-required"]) });
    const mint: CerDraft = {
      caseId: "viable-mint-cutting", classification: "living", claim: "The viable mint cutting is living.",
      evidenceIds: ["mint-growth", "mint-response"],
      reasoning: "Plants do not respond or respire, but the viable cutting grows roots and has plant cells, therefore those observations support the living claim together.",
      limitation: "One characteristic alone is not enough to decide whether something is living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(mint)).toMatchObject({ ok: false, issues: expect.arrayContaining(["plants-do-not-respond-or-respire"]) });
  });

  it("never converts an unknown evidence state into absence", () => {
    const unknownClaims = LIVING_CASES.flatMap((item) => item.claims.filter((claim) => claim.state === "unknown"));
    expect(unknownClaims.length).toBeGreaterThan(0);
    expect(unknownClaims.every((claim) => /unknown|not (treated|used)|does not/i.test(claim.text))).toBe(true);
    expect(unknownClaims.every((claim) => claim.state !== "absent")).toBe(true);
  });

  it("enforces support polarity, canonical evidence and mandatory qualified mechanisms", () => {
    const coral = coralCer();
    expect(assessCer({ ...coral, evidenceIds: ["coral-waste", "coral-polyps"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["evidence-order"]) });
    expect(assessCer({ ...coral, evidenceIds: ["coral-polyps", "coral-polyps"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["duplicate-evidence"]) });
    expect(assessCer({ ...coral, evidenceIds: ["coral-polyps", "coral-waste"], reasoning: "There are no animal polyps and no waste removal in the colony; therefore the selected words cannot provide positive support for a living claim together." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["evidence-not-explained"]) });

    const leaf: CerDraft = {
      caseId: "verified-deceased-leaf", classification: "once-living", claim: "The verified deceased leaf is once-living.",
      evidenceIds: ["leaf-provenance", "leaf-senescence", "leaf-membrane-damage"],
      reasoning: "Recorded plant provenance shows its cellular origin, while completed senescence and membrane damage show cell death; therefore the combined evidence supports once-living.",
      limitation: "One characteristic alone is not enough to decide whether something was once living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(leaf).ok).toBe(true);
    expect(assessCer({ ...leaf, evidenceIds: ["leaf-provenance", "leaf-appearance"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["once-living-proof"]) });

    const vehicle: CerDraft = {
      caseId: "moving-vehicle", classification: "never-living", claim: "The moving vehicle is never-living.",
      evidenceIds: ["vehicle-combustion", "vehicle-cells"],
      reasoning: "Fuel combustion drives engineered mechanical motion, while the vehicle has no cellular organisation; therefore these non-biological mechanisms support the never-living claim.",
      limitation: "One characteristic alone is not enough to decide whether something was ever living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(vehicle).ok).toBe(true);
    expect(assessCer({ ...vehicle, evidenceIds: ["vehicle-motion", "vehicle-cells"] })).toMatchObject({ ok: false, issues: expect.arrayContaining(["non-biological-mechanism"]) });
  });

  it("rejects negated claims, later contradictions, generic keywords, markup and copied source text", () => {
    const coral = coralCer();
    for (const claim of ["This coral colony is not really living.", "This coral colony cannot be considered living."]) {
      expect(assessCer({ ...coral, claim })).toMatchObject({ ok: false, issues: expect.arrayContaining(["claim-does-not-state-classification"]) });
    }
    const vehicle: CerDraft = {
      caseId: "moving-vehicle", classification: "never-living", claim: "The moving vehicle is never-living.", evidenceIds: ["vehicle-combustion", "vehicle-cells"],
      reasoning: "Fuel combustion drives engineered mechanical motion and there are no cells; therefore it is never-living, but actually living when the engine starts.",
      limitation: "One characteristic alone is not enough to decide whether something was ever living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(vehicle)).toMatchObject({ ok: false, issues: expect.arrayContaining(["reasoning-contradiction"]) });
    expect(assessCer({ ...vehicle, claim: "The moving vehicle is not never-living." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["claim-does-not-state-classification"]) });
    const leaf: CerDraft = {
      caseId: "verified-deceased-leaf", classification: "once-living", claim: "The verified leaf is once-living.", evidenceIds: ["leaf-provenance", "leaf-senescence", "leaf-membrane-damage"],
      reasoning: "Plant provenance, completed senescence and membrane damage show cell death; therefore it is once-living, but it is actually living now.",
      limitation: "One characteristic alone is not enough to decide whether something was once living.",
      supportUsed: "none", workedExampleSeen: false,
    };
    expect(assessCer(leaf)).toMatchObject({ ok: false, issues: expect.arrayContaining(["reasoning-contradiction"]) });
    expect(assessCer({ ...coral, reasoning: "Polyps colony skeleton living viable cell because living colony coral polyp words repeat without interpreting a second selected observation or making a scientific connection." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["evidence-not-explained"]) });
    expect(assessCer({ ...coral, claim: "<strong>This qualified coral colony is living.</strong>" })).toMatchObject({ ok: false, issues: expect.arrayContaining(["unsafe-text"]) });
    expect(assessCer({ ...coral, claim: "**This qualified coral colony is living.**" })).toMatchObject({ ok: false, issues: expect.arrayContaining(["unsafe-text"]) });
    const sourceText = LIVING_CASES.find((item) => item.id === "live-coral-colony")!.claims.find((claim) => claim.id === "coral-waste")!.text;
    expect(assessCer({ ...coral, reasoning: sourceText })).toMatchObject({ ok: false, issues: expect.arrayContaining(["source-copy"]) });
    const coralCase = LIVING_CASES.find((item) => item.id === "live-coral-colony")!;
    const copiedPair = `${coralCase.claims.find((item) => item.id === "coral-polyps")!.text} ${coralCase.claims.find((item) => item.id === "coral-waste")!.text} Therefore these support the claim.`;
    expect(assessCer({ ...coral, reasoning: copiedPair })).toMatchObject({ ok: false, issues: expect.arrayContaining(["source-copy"]) });
    const retracted = "The colony has animal polyps and removes waste, so these support life; however there are no animal polyps and no waste removal after all.";
    expect(assessCer({ ...coral, reasoning: retracted })).toMatchObject({ ok: false, issues: expect.arrayContaining(["reasoning-contradiction"]) });
  });

  it("rejects forged, exotic and trapped response structures without throwing", () => {
    const sort = createCaseSortEvidenceResponse(correctSort());
    const cer = createCerEvidenceResponse(coralCer());
    const extra = [...sort.classifications]; Object.defineProperty(extra, "extra", { value: true });
    const nullArray = Object.setPrototypeOf([...cer.evidenceIds], null);
    const trapped = new Proxy(cer, { getPrototypeOf: () => { throw new Error("trap"); } });
    const revoked = Proxy.revocable([...cer.evidenceIds], {}); revoked.revoke();
    for (const candidate of [
      { ...sort, classifications: extra },
      { ...cer, evidenceIds: nullArray },
      trapped,
      { ...cer, evidenceIds: revoked.proxy },
      { ...cer, passed: true },
    ]) {
      expect(() => isCaseSortEvidenceResponse(candidate)).not.toThrow();
      expect(() => isCerEvidenceResponse(candidate)).not.toThrow();
    }
    expect(isCaseSortEvidenceResponse({ ...sort, classifications: extra })).toBe(false);
    expect(isCerEvidenceResponse({ ...cer, evidenceIds: nullArray })).toBe(false);
    expect(isCerEvidenceResponse(trapped)).toBe(false);
    expect(isCerEvidenceResponse({ ...cer, evidenceIds: revoked.proxy })).toBe(false);
    expect(isCerEvidenceResponse({ ...cer, passed: true })).toBe(false);
  });
});
