import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import provenanceArtifact from "@/src/data/key-provenance.json" with { type: "json" };
import { INTERPRETER_KEY, KEY_PROVENANCE_SHA256, backtrack, chooseAlternative, hasCompleteFeatureProvenance, isKeyBuilderResponse, isKeyInterpretationResponse, keyGraphFingerprint, keyInterpretationFingerprint, startTraversal, validateKeyGraph, type KeyGraph } from "@/src/science/classification/key-engine";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- deliberately malformed runtime graph fixtures need mutable untyped shape.
const copy = (): any => JSON.parse(JSON.stringify(INTERPRETER_KEY));
const codes = (graph: KeyGraph) => validateKeyGraph(graph).issues.map((issue) => issue.code);

describe("dichotomous key engine", () => {
  it("runs the supplied bounded teaching graph and repairs a wrong observation", () => {
    expect(validateKeyGraph(INTERPRETER_KEY).valid).toBe(true);
    let state = startTraversal("blue-tongue");
    state = chooseAlternative(state, "start-scales").state;
    const wrong = chooseAlternative(state, "reptile-none");
    expect(wrong.diagnosis).toMatch(/four side limbs/i);
    const repaired = backtrack(wrong.state);
    expect(repaired.currentNodeId).toBe("reptile-limbs");
    expect(chooseAlternative(repaired, "reptile-four").state.resolvedId).toBe("blue-tongue");
  });

  it("accepts a valid key for a non-universal declared subset", () => {
    const graph: KeyGraph = { rootId: "start", declaredSpecimens: ["kangaroo", "brown-snake"], nodes: [{ id: "start", feature: "body-covering", alternatives: [{ id: "start-hair", value: "hair-fur", statement: "The supplied record describes hair/fur", target: "specimen:kangaroo" }, { id: "start-scales", value: "scales", statement: "The supplied record describes body scales", target: "specimen:brown-snake" }] }] };
    expect(validateKeyGraph(graph).valid).toBe(true);
  });

  it("rejects invalid couplets and evidence claims node-specifically", () => {
    const zero = copy(); zero.nodes[0] = { ...zero.nodes[0], alternatives: [] }; expect(codes(zero)).toContain("alternatives");
    const one = copy(); one.nodes[0] = { ...one.nodes[0], alternatives: [one.nodes[0].alternatives[0]] }; expect(codes(one)).toContain("alternatives");
    const three = copy(); three.nodes[0] = { ...three.nodes[0], alternatives: [...three.nodes[0].alternatives, { ...three.nodes[0].alternatives[0], id: "third" }] }; expect(codes(three)).toContain("alternatives");
    const identical = copy(); identical.nodes[0] = { ...identical.nodes[0], alternatives: [{ ...identical.nodes[0].alternatives[0], statement: "Visible wings are present" }, { ...identical.nodes[0].alternatives[1], statement: "Visible wings are present" }] }; expect(codes(identical)).toContain("identical");
    const different = copy(); different.nodes[0] = { ...different.nodes[0], alternatives: [{ ...different.nodes[0].alternatives[0], statement: "Visible hair/fur is present" }, ...different.nodes[0].alternatives.slice(1)] }; expect(codes(different)).toContain("different-feature");
    const hidden = copy(); hidden.nodes[0] = { ...hidden.nodes[0], feature: "large in winter habitat" }; expect(codes(hidden)).toEqual(expect.arrayContaining(["unsupported-feature", "subjective-threshold"]));
    const overlap = copy(); overlap.nodes[0] = { ...overlap.nodes[0], alternatives: [{ ...overlap.nodes[0].alternatives[0], value: "yes" }, { ...overlap.nodes[0].alternatives[1], value: "yes" }] }; expect(codes(overlap)).toContain("ambiguous");
    const gap = copy(); gap.nodes[0] = { ...gap.nodes[0], alternatives: [{ ...gap.nodes[0].alternatives[0], value: "no" }, { ...gap.nodes[0].alternatives[1], value: "no" }] }; expect(codes(gap)).toContain("ambiguous");
    const empty = copy(); empty.nodes[0] = { ...empty.nodes[0], alternatives: [{ ...empty.nodes[0].alternatives[0], id: " ", statement: " " }, ...empty.nodes[0].alternatives.slice(1)] }; expect(codes(empty)).toContain("malformed");
  });

  it("rejects malformed targets, cycles, orphans and duplicate terminal resolutions", () => {
    const missing = copy(); missing.nodes[0] = { ...missing.nodes[0], alternatives: [{ ...missing.nodes[0].alternatives[0], target: "node:nope" }, ...missing.nodes[0].alternatives.slice(1)] }; expect(codes(missing)).toContain("missing-target");
    const cycle = copy(); cycle.nodes[2] = { ...cycle.nodes[2], alternatives: [{ ...cycle.nodes[2].alternatives[0], target: "node:start" }, ...cycle.nodes[2].alternatives.slice(1)] }; expect(codes(cycle)).toContain("cycle");
    const orphan = copy(); orphan.nodes = [...orphan.nodes, { id: "orphan", feature: "visible-wings", alternatives: [{ id: "orphan-yes", value: "yes", statement: "Visible wings are present", target: "specimen:kookaburra" }, { id: "orphan-no", value: "no", statement: "Visible wings are not present", target: "specimen:wombat" }] }]; expect(codes(orphan)).toContain("unreachable");
    const duplicate = copy(); duplicate.nodes[2] = { ...duplicate.nodes[2], alternatives: [{ ...duplicate.nodes[2].alternatives[0], target: "specimen:brown-snake" }, ...duplicate.nodes[2].alternatives.slice(1)] }; expect(codes(duplicate)).toContain("duplicate-resolution");
    const undeclared = copy(); undeclared.nodes[0].alternatives[0].target = "specimen:unlisted"; expect(codes(undeclared)).toContain("undeclared-specimen");
    const unresolved = copy(); unresolved.nodes[0].alternatives[0].target = "node:missing"; expect(codes(unresolved)).toEqual(expect.arrayContaining(["missing-target", "unresolved"]));
    const forbidden = copy(); forbidden.nodes[0].alternatives[0].statement = "Choose the animal that hunts here in winter"; expect(codes(forbidden)).toEqual(expect.arrayContaining(["unsupported-feature", "different-feature"]));
  });

  it("returns a report rather than throwing for malformed inputs", () => {
    expect(() => validateKeyGraph({ rootId: "x", declaredSpecimens: [], nodes: [{ id: "x", feature: "visible-wings", alternatives: null }] } as unknown as KeyGraph)).not.toThrow();
    expect(codes({ rootId: "x", declaredSpecimens: [], nodes: [{ id: "x", feature: "visible-wings", alternatives: null }] } as unknown as KeyGraph)).toContain("malformed");
    expect(validateKeyGraph({ rootId: null, declaredSpecimens: "no", nodes: null } as unknown as KeyGraph).issues[0]?.code).toBe("malformed");
    expect(() => validateKeyGraph({ rootId: "start", declaredSpecimens: ["blue-tongue"], nodes: [null] } as unknown as KeyGraph)).not.toThrow();
    expect(() => validateKeyGraph({ rootId: "start", declaredSpecimens: ["blue-tongue"], nodes: [{ id: "start", feature: "body-covering", alternatives: [null] }] } as unknown as KeyGraph)).not.toThrow();
    expect(validateKeyGraph({ rootId: "start", declaredSpecimens: ["blue-tongue"], nodes: [{ id: "start", feature: "body-covering", alternatives: null }] } as unknown as KeyGraph).issues.map((issue) => issue.code)).toContain("malformed");
  });

  it("bounds graph work and never recurses through an adversarial graph", () => {
    const nodes = Array.from({ length: 7000 }, (_, index) => ({ id: `node-${index + 10}`, feature: "body-covering", alternatives: [] }));
    const graph = { rootId: "node-10", declaredSpecimens: ["blue-tongue"], nodes } as unknown as KeyGraph;
    expect(() => validateKeyGraph(graph)).not.toThrow();
    expect(codes(graph)).toContain("graph-too-large");
  });

  it("requires exact, complete per-specimen-feature-value provenance without claiming pending review is complete", () => {
    expect(hasCompleteFeatureProvenance()).toBe(true);
    expect(provenanceArtifact).toMatchObject({ schema: "lifelens.key-provenance", version: 1, dataset: "lifelens-south-east-key-v1" });
    expect(provenanceArtifact.records).toHaveLength(8);
    const keys = ["specimenId", "featureId", "value", "sourceOrganisation", "sourceTitle", "sourceUrl", "publishedOrUpdatedDate", "accessedAt", "attributionLicenceNote", "evidenceBasis", "evidenceLocator", "reviewStatus", "reviewedAt"];
    for (const source of provenanceArtifact.records) {
      expect(Object.keys(source).sort()).toEqual([...keys].sort());
      expect(source.sourceUrl).toMatch(/^https:\/\//);
      expect(source.accessedAt).toMatch(/^2026-07-17$/);
      expect(source.reviewStatus).toBe("pending");
      expect(source.reviewedAt).toBeNull();
    }
  });

  it("binds validation provenance to the versioned local source artifact", () => {
    const artifact = readFileSync("src/data/key-provenance.json");
    expect(createHash("sha256").update(artifact).digest("hex")).toBe(KEY_PROVENANCE_SHA256);
  });

  it("persists only exhaustive, validated key responses", () => {
    expect(isKeyInterpretationResponse({ fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-scales", correct: true }, { nodeId: "reptile-limbs", alternativeId: "reptile-four", correct: true }], repairs: 0, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" })).toBe(true);
    expect(isKeyInterpretationResponse({ fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-scales", correct: false }], repairs: 0, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" })).toBe(false);
    expect(isKeyInterpretationResponse({ fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-hair", correct: true }], repairs: 0, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" })).toBe(false);
    expect(isKeyInterpretationResponse({ fixtureId: "blue-tongue", path: [], repairs: -1, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1", extra: true })).toBe(false);
    const response = { graph: INTERPRETER_KEY, report: validateKeyGraph(INTERPRETER_KEY), fingerprint: JSON.stringify({ rootId: "start" }), declaredSet: "south-east-learning-set-v1" };
    expect(isKeyBuilderResponse(response)).toBe(false);
    expect(isKeyBuilderResponse({ ...response, fingerprint: keyGraphFingerprint(INTERPRETER_KEY) })).toBe(true);
    expect(isKeyBuilderResponse({ ...response, report: { valid: true }, fingerprint: keyGraphFingerprint(INTERPRETER_KEY) })).toBe(false);
  });

  it("canonicalizes semantically reordered key and interpretation fingerprints", () => {
    const reordered = { declaredSpecimens: [...INTERPRETER_KEY.declaredSpecimens].reverse(), nodes: [...INTERPRETER_KEY.nodes].reverse().map((node) => ({ alternatives: [...node.alternatives].reverse().map((alternative) => ({ target: alternative.target, statement: alternative.statement, value: alternative.value, id: alternative.id })), feature: node.feature, id: node.id })), rootId: INTERPRETER_KEY.rootId } as KeyGraph;
    expect(keyGraphFingerprint(reordered)).toBe(keyGraphFingerprint(INTERPRETER_KEY));
    expect(keyInterpretationFingerprint({ repairs: 0, keyVersion: "south-east-learning-set-v1", resolvedId: "blue-tongue", path: [{ correct: true, alternativeId: "start-scales", nodeId: "start" }], fixtureId: "blue-tongue" })).toBe(keyInterpretationFingerprint({ fixtureId: "blue-tongue", path: [{ nodeId: "start", alternativeId: "start-scales", correct: true }], repairs: 0, resolvedId: "blue-tongue", keyVersion: "south-east-learning-set-v1" }));
  });
});
