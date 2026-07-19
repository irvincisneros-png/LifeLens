import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TAXA,
  TAXONOMIC_RANKS,
  TAXONOMY_REVIEW,
  assessTaxonomyAttempt,
  compareTaxa,
  createTaxonomyEvidenceResponse,
  emptyRankPath,
  isTaxonomyEvidenceResponse,
  taxonomyEvidenceFingerprint,
} from "@/src/science/classification/taxonomy-engine";

describe("audited taxonomy engine", () => {
  it("pins the reviewed source artefact and keeps human review honestly pending", () => {
    const bytes = readFileSync("src/data/taxonomy-provenance.json");
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("3c110b8c28e8f6805ea2052e30731aef100d76942ca00e977ac8be7b5f7330f1");
    expect(TAXONOMY_REVIEW).toMatchObject({ checkedAt: "2026-07-17", reviewStatus: "pending", reviewedAt: null });
  });

  it("gives every taxon exactly one complete seven-rank path whose species matches its accepted name", () => {
    expect(TAXONOMIC_RANKS).toEqual(["kingdom", "phylum", "class", "order", "family", "genus", "species"]);
    expect(TAXA).toHaveLength(4);
    for (const taxon of TAXA) {
      expect(Object.keys(taxon.rankPath)).toEqual(TAXONOMIC_RANKS);
      expect(taxon.rankPath.species).toBe(taxon.acceptedScientificName);
      expect(taxon.acceptedScientificName).toBe(`${taxon.rankPath.genus} ${taxon.specificEpithet}`);
      expect(taxon.source.url).toMatch(/^https:\/\/biodiversity\.org\.au\/afd\/taxa\//);
      expect(taxon.source.checkedAt).toBe("2026-07-17");
    }
  });

  it("accepts only the exact selected rank path and accepted full binomial", () => {
    const wombat = TAXA.find((taxon) => taxon.id === "common-wombat")!;
    expect(assessTaxonomyAttempt(wombat.id, wombat.rankPath, "  Vombatus   ursinus ")).toMatchObject({ ok: true, normalizedName: "Vombatus ursinus", issues: [] });
    const wrong = assessTaxonomyAttempt(wombat.id, { ...wombat.rankPath, family: "Macropodidae" }, "Vombatus ursinus");
    expect(wrong.ok).toBe(false);
    expect(wrong.issues).toContain("rank:family");
  });

  it("compares two audited paths without turning a rank into a feature claim", () => {
    const mammals = compareTaxa("eastern-grey-kangaroo", "common-wombat")!;
    expect(mammals.lowestSharedRank).toBe("order");
    expect(mammals.firstDifferentRank).toBe("family");
    expect(mammals.sharedFeature).toMatch(/hair\/fur/i);
    expect(mammals.evidenceLimit).toMatch(/do not prove/i);
    const acrossGroups = compareTaxa("eastern-grey-kangaroo", "eastern-brown-snake")!;
    expect(acrossGroups.lowestSharedRank).toBe("phylum");
    expect(acrossGroups.firstDifferentRank).toBe("class");
    expect(acrossGroups.distinguishingFeature).toMatch(/body-scale/i);
    expect(compareTaxa("missing", "common-wombat")).toBeUndefined();
  });

  it.each([
    ["Common wombat", "name-common-name"],
    ["ursinus", "name-epithet-only"],
    ["vombatus ursinus", "name-genus-case"],
    ["Vombatus Ursinus", "name-epithet-case"],
    ["Vombatus", "name-word-count"],
    ["Vombatus ursinus extra", "name-word-count"],
    ["V. ursinus", "name-abbreviation-before-full-use"],
    ["Macropus giganteus", "name-not-accepted"],
  ])("rejects misconception/adversarial name %s", (name, issue) => {
    const wombat = TAXA.find((taxon) => taxon.id === "common-wombat")!;
    const result = assessTaxonomyAttempt(wombat.id, wombat.rankPath, name);
    expect(result.ok).toBe(false);
    expect(result.issues).toContain(issue);
  });

  it("replays correction history and rejects forged history, paths, names and extra keys", () => {
    const wombat = TAXA.find((taxon) => taxon.id === "common-wombat")!;
    const failedPath = { ...emptyRankPath(), kingdom: "Animalia" };
    const failed = assessTaxonomyAttempt(wombat.id, failedPath, "ursinus");
    const response = createTaxonomyEvidenceResponse(wombat.id, wombat.rankPath, wombat.acceptedScientificName, [{ rankPath: failedPath, scientificName: "ursinus", issues: failed.issues }]);
    expect(isTaxonomyEvidenceResponse(response)).toBe(true);
    expect(taxonomyEvidenceFingerprint(response)).toBe(taxonomyEvidenceFingerprint(JSON.parse(JSON.stringify(response))));
    expect(isTaxonomyEvidenceResponse({ ...response, scientificName: "Common wombat" })).toBe(false);
    expect(isTaxonomyEvidenceResponse({ ...response, rankPath: { ...response.rankPath, genus: "Macropus" } })).toBe(false);
    expect(isTaxonomyEvidenceResponse({ ...response, correctionHistory: [{ ...response.correctionHistory[0], issues: ["name-common-name"] }] })).toBe(false);
    expect(isTaxonomyEvidenceResponse({ ...response, passed: true })).toBe(false);
    expect(isTaxonomyEvidenceResponse({ ...response, rankPath: Object.assign(Object.create({ polluted: true }), response.rankPath) })).toBe(false);
  });

  it("is total over hostile array prototypes and rejects extra array keys", () => {
    const taxon = TAXA[0]!;
    const failedPath = { ...taxon.rankPath, family: "wrong" };
    const failed = assessTaxonomyAttempt(taxon.id, failedPath, taxon.specificEpithet);
    const response = createTaxonomyEvidenceResponse(taxon.id, taxon.rankPath, taxon.acceptedScientificName, [{ rankPath: failedPath, scientificName: taxon.specificEpithet, issues: failed.issues }]);
    const nullSourceIds = Object.setPrototypeOf([...response.sourceIds], null);
    const extraSourceIds = [...response.sourceIds]; Object.defineProperty(extraSourceIds, "polluted", { value: true, enumerable: true });
    const nullHistory = Object.setPrototypeOf([...response.correctionHistory], null);
    const extraHistory = [...response.correctionHistory]; Object.defineProperty(extraHistory, "extra", { value: true, enumerable: false });
    const nullIssues = Object.setPrototypeOf([...response.correctionHistory[0]!.issues], null);
    const extraIssues = [...response.correctionHistory[0]!.issues]; Object.defineProperty(extraIssues, "constructorCopy", { value: "bad", enumerable: true });
    for (const candidate of [
      { ...response, sourceIds: nullSourceIds }, { ...response, sourceIds: extraSourceIds },
      { ...response, correctionHistory: nullHistory }, { ...response, correctionHistory: extraHistory },
      { ...response, correctionHistory: [{ ...response.correctionHistory[0]!, issues: nullIssues }] },
      { ...response, correctionHistory: [{ ...response.correctionHistory[0]!, issues: extraIssues }] },
    ]) expect(() => isTaxonomyEvidenceResponse(candidate)).not.toThrow();
    for (const candidate of [
      { ...response, sourceIds: nullSourceIds }, { ...response, sourceIds: extraSourceIds },
      { ...response, correctionHistory: nullHistory }, { ...response, correctionHistory: extraHistory },
      { ...response, correctionHistory: [{ ...response.correctionHistory[0]!, issues: nullIssues }] },
      { ...response, correctionHistory: [{ ...response.correctionHistory[0]!, issues: extraIssues }] },
    ]) expect(isTaxonomyEvidenceResponse(candidate)).toBe(false);
  });

  it("returns false rather than throwing for proxy and accessor traps", () => {
    const taxon = TAXA[0]!;
    const response = createTaxonomyEvidenceResponse(taxon.id, taxon.rankPath, taxon.acceptedScientificName, []);
    const trappedObject = new Proxy(response, { getPrototypeOf: () => { throw new Error("prototype trap"); } });
    const trappedArray = new Proxy([...response.sourceIds], { ownKeys: () => { throw new Error("keys trap"); } });
    const trappedProperty = new Proxy(response, { get: (target, key, receiver) => { if (key === "sourceIds") throw new Error("get trap"); return Reflect.get(target, key, receiver); } });
    const revoked = Proxy.revocable([...response.sourceIds], {}); revoked.revoke();
    for (const candidate of [trappedObject, { ...response, sourceIds: trappedArray }, trappedProperty, { ...response, sourceIds: revoked.proxy }]) {
      expect(() => isTaxonomyEvidenceResponse(candidate)).not.toThrow();
      expect(isTaxonomyEvidenceResponse(candidate)).toBe(false);
    }
  });
});
