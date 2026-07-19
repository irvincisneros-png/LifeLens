import { describe, expect, it } from "vitest";
import { CURATED_MATRIX } from "@/src/science/classification/compare-engine";
import { appendClassificationEvidence, createClassificationEvidenceRecord, createEnvelope, isValidClassificationEvidenceRecord, parseClassificationEvidenceImport, readClassificationEvidence, replaceClassificationEvidence } from "@/src/science/classification/evidence-store";
import { INTERPRETER_KEY, keyGraphFingerprint, validateKeyGraph } from "@/src/science/classification/key-engine";
import { TAXA, assessTaxonomyAttempt, createTaxonomyEvidenceResponse } from "@/src/science/classification/taxonomy-engine";

function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } };
}

const response = {
  matrix: CURATED_MATRIX,
  withinClaims: [{ group: "mammals", feature: "hair-fur" }, { group: "reptiles", feature: "body-scales" }],
  betweenClaim: "body-covering-difference",
  conclusion: "Within groups are similar and between groups have a different body-covering record.",
  uncertainty: "Unknown or not visible evidence remains a limit rather than absence.",
} as const;

describe("shared classification evidence store", () => {
  it("rejects invalid records and canonical duplicate records before writes", () => {
    const local = storage(); const session = storage();
    const record = createClassificationEvidenceRecord("compare", "structural-comparison", "3.1.4", response, new Date("2026-07-17T00:00:00.000Z"));
    const first = appendClassificationEvidence([], record, local, session);
    expect(first.tier).toBe("persistent");
    const duplicate = appendClassificationEvidence(first.records, createClassificationEvidenceRecord("compare", "structural-comparison", "3.1.4", { ...response, conclusion: ` ${response.conclusion.toUpperCase()} ` }), local, session);
    expect(duplicate.tier).toBe("duplicate");
    expect(appendClassificationEvidence([], { ...record, response: { ...response, betweenClaim: "relatedness" } }, local, session).tier).toBe("invalid");
  });

  it("migrates only strict legacy purpose records", () => {
    const local = storage(); const session = storage();
    local.setItem("lifelens:v1:classification-purpose-evidence", JSON.stringify([{
      id: "purpose-comparison-abcd1234", schema: "lifelens.classification-purpose-evidence", version: 1, outcome: "3.1.2", kind: "comparison", createdAt: "2026-07-17T00:00:00.000Z",
      response: { criterion: "card-records-wings", labels: { matches: "Records wings", doesNotMatch: "Does not record wings" }, assignments: { kookaburra: "matches", "brown-snake": "does-not-match", "blue-tongue": "does-not-match", wombat: "does-not-match" }, investigationChoice: "different-criteria" },
    }]));
    const loaded = readClassificationEvidence(local, session);
    expect(loaded.records).toHaveLength(1);
    expect(loaded.records[0]).toMatchObject({ activity: "purpose", outcome: "3.1.2", kind: "comparison" });
    expect(JSON.parse(local.getItem("lifelens:v2:classification-evidence") ?? "null")).toMatchObject({ schema: "lifelens.classification-evidence", version: 2 });
  });

  it("rejects malformed current envelopes atomically instead of treating them as persistent evidence", () => {
    const local = storage(); const session = storage();
    const record = createClassificationEvidenceRecord("compare", "structural-comparison", "3.1.4", response, new Date("2026-07-17T00:00:00.000Z"));
    local.setItem("lifelens:v2:classification-evidence", JSON.stringify({
      schema: "lifelens.classification-evidence", version: 2, applicationVersion: "", updatedAt: "not-a-date", unexpected: true,
      records: [{ ...record, id: "", createdAt: "bad-date", extra: true }],
    }));
    const loaded = readClassificationEvidence(local, session);
    expect(loaded).toMatchObject({ records: [], tier: "memory" });
    expect(loaded.warning).toMatch(/could not be read/i);
  });

  it("reports session-only legacy migration when persistent storage cannot accept the v2 envelope", () => {
    const persistent = { getItem: (key: string) => key === "lifelens:v1:classification-purpose-evidence" ? JSON.stringify([{
      id: "purpose-comparison-abcd1234", schema: "lifelens.classification-purpose-evidence", version: 1, outcome: "3.1.2", kind: "comparison", createdAt: "2026-07-17T00:00:00.000Z",
      response: { criterion: "card-records-wings", labels: { matches: "Records wings", doesNotMatch: "Does not record wings" }, assignments: { kookaburra: "matches", "brown-snake": "does-not-match", "blue-tongue": "does-not-match", wombat: "does-not-match" }, investigationChoice: "different-criteria" },
    }]) : null, setItem: () => { throw new Error("persistent unavailable"); } };
    const session = storage();
    const loaded = readClassificationEvidence(persistent, session);
    expect(loaded).toMatchObject({ tier: "session" });
    expect(loaded.warning).toMatch(/session only/i);
    expect(session.getItem("lifelens:v2:classification-evidence:session")).toContain("lifelens.classification-evidence");
  });

  it("admits only strict repaired key paths and a passing bounded key graph", () => {
    const local = storage(); const session = storage();
    const path = { fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-scales", correct: true }, { nodeId: "reptile-limbs", alternativeId: "reptile-four", correct: true }], repairs: 1, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" } as const;
    const savedPath = appendClassificationEvidence([], createClassificationEvidenceRecord("keys", "key-interpretation", "3.1.6", path, new Date("2026-07-17T00:00:00.000Z")), local, session);
    expect(savedPath.tier).toBe("persistent");
    expect(appendClassificationEvidence([], createClassificationEvidenceRecord("keys", "key-interpretation", "3.1.6", { ...path, resolvedId: "wombat" }, new Date("2026-07-17T00:00:00.000Z")), local, session).tier).toBe("invalid");
    const graph = { graph: INTERPRETER_KEY, report: validateKeyGraph(INTERPRETER_KEY), fingerprint: keyGraphFingerprint(INTERPRETER_KEY), declaredSet: "south-east-learning-set-v1" } as const;
    expect(appendClassificationEvidence(savedPath.records, createClassificationEvidenceRecord("keys", "key-builder", "3.1.6", graph, new Date("2026-07-17T00:01:00.000Z")), local, session).tier).toBe("persistent");
  });

  it("keeps valid key evidence in the honest session and memory fallback tiers", () => {
    const path = { fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-scales", correct: true }, { nodeId: "reptile-limbs", alternativeId: "reptile-four", correct: true }], repairs: 1, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" } as const;
    const record = createClassificationEvidenceRecord("keys", "key-interpretation", "3.1.6", path, new Date("2026-07-17T00:00:00.000Z"));
    const unavailable = { getItem: () => null, setItem: () => { throw new Error("storage unavailable"); } };
    const sessionOnly = appendClassificationEvidence([], record, unavailable, storage());
    expect(sessionOnly).toMatchObject({ tier: "session" });
    expect(sessionOnly.warning).toMatch(/session only/i);
    const memoryOnly = appendClassificationEvidence([], record, unavailable, unavailable);
    expect(memoryOnly).toMatchObject({ tier: "memory" });
    expect(memoryOnly.warning).toMatch(/while this tab stays open/i);
  });

  it("admits only replayed exact taxonomy evidence and canonical-deduplicates it", () => {
    const local = storage(); const session = storage(); const kangaroo = TAXA[0]!;
    const failedPath = { ...kangaroo.rankPath, family: "Vombatidae" };
    const failed = assessTaxonomyAttempt(kangaroo.id, failedPath, "giganteus");
    const response = createTaxonomyEvidenceResponse(kangaroo.id, kangaroo.rankPath, kangaroo.acceptedScientificName, [{ rankPath: failedPath, scientificName: "giganteus", issues: failed.issues }]);
    const record = createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", response, new Date("2026-07-17T00:00:00.000Z"));
    const saved = appendClassificationEvidence([], record, local, session);
    expect(saved.tier).toBe("persistent");
    expect(appendClassificationEvidence(saved.records, { ...record, id: `${record.id}-again` }, local, session).tier).toBe("duplicate");
    expect(appendClassificationEvidence([], { ...record, response: { ...response, scientificName: kangaroo.commonName } }, local, session).tier).toBe("invalid");
    expect(appendClassificationEvidence([], { ...record, response: { ...response, correctionHistory: [{ ...response.correctionHistory[0], issues: ["name-common-name"] }] } }, local, session).tier).toBe("invalid");
  });

  it("centrally rejects repeated issued IDs and polluted record prototypes", () => {
    const local = storage(); const session = storage(); const kangaroo = TAXA[0]!; const wombat = TAXA[1]!;
    const first = createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", createTaxonomyEvidenceResponse(kangaroo.id, kangaroo.rankPath, kangaroo.acceptedScientificName, []), new Date("2026-07-17T00:00:00.000Z"));
    const second = { ...createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", createTaxonomyEvidenceResponse(wombat.id, wombat.rankPath, wombat.acceptedScientificName, []), new Date("2026-07-17T00:01:00.000Z")), id: first.id };
    expect(appendClassificationEvidence([first], second, local, session).tier).toBe("invalid");
    expect(replaceClassificationEvidence([first, second], local, session).tier).toBe("invalid");
    expect(() => createEnvelope([first, second])).toThrow(/repeated record ID/i);
    const repeatedEnvelope = { schema: "lifelens.classification-evidence", version: 2, applicationVersion: "1.0.0-stage.4", updatedAt: "2026-07-17T00:02:00.000Z", records: [first, second] };
    expect(() => parseClassificationEvidenceImport(JSON.stringify(repeatedEnvelope))).toThrow(/released schema and version/i);
    const polluted = Object.assign(Object.create({ inherited: true }), first);
    expect(replaceClassificationEvidence([polluted], local, session).tier).toBe("invalid");
  });

  it("rewrites every reachable classification store so session evidence cannot resurrect", () => {
    const local = storage(); const session = storage(); const kangaroo = TAXA[0]!;
    const record = createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", createTaxonomyEvidenceResponse(kangaroo.id, kangaroo.rankPath, kangaroo.acceptedScientificName, []), new Date("2026-07-17T00:00:00.000Z"));
    local.setItem("lifelens:v2:classification-evidence", JSON.stringify(createEnvelope([])));
    session.setItem("lifelens:v2:classification-evidence:session", JSON.stringify(createEnvelope([record])));
    const result = replaceClassificationEvidence([], local, session);
    expect(result.tier).toBe("persistent");
    expect(JSON.parse(local.getItem("lifelens:v2:classification-evidence")!).records).toEqual([]);
    expect(JSON.parse(session.getItem("lifelens:v2:classification-evidence:session")!).records).toEqual([]);
    const persistentUnavailable = { getItem: () => { throw new Error("unavailable"); }, setItem: () => { throw new Error("unavailable"); } };
    expect(readClassificationEvidence(persistentUnavailable, session).records).toEqual([]);
  });

  it("returns false or invalid for proxy property traps at every shared validation boundary", () => {
    const local = storage(); const session = storage(); const kangaroo = TAXA[0]!;
    const record = createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", createTaxonomyEvidenceResponse(kangaroo.id, kangaroo.rankPath, kangaroo.acceptedScientificName, []), new Date("2026-07-17T00:00:00.000Z"));
    const ownKeysTrap = new Proxy(record, { ownKeys: () => { throw new Error("ownKeys trap"); } });
    const getTrap = new Proxy(record, { get: (target, key, receiver) => { if (key === "response") throw new Error("get trap"); return Reflect.get(target, key, receiver); } });
    for (const candidate of [ownKeysTrap, getTrap]) {
      expect(() => isValidClassificationEvidenceRecord(candidate)).not.toThrow();
      expect(isValidClassificationEvidenceRecord(candidate)).toBe(false);
      expect(() => appendClassificationEvidence([], candidate, local, session)).not.toThrow();
      expect(appendClassificationEvidence([], candidate, local, session).tier).toBe("invalid");
      expect(() => replaceClassificationEvidence([candidate], local, session)).not.toThrow();
      expect(replaceClassificationEvidence([candidate], local, session).tier).toBe("invalid");
    }
  });
});
