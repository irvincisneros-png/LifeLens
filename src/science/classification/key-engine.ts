/** Pure, bounded dichotomous-key data, traversal and graph validation rules. */
import provenanceArtifact from "@/src/data/key-provenance.json" with { type: "json" };
export const CLASSIFICATION_KEYS_OUTCOME = "3.1.6" as const;
/** SHA-256 of the exact versioned provenance artifact, recomputed in the contract test. */
export const KEY_PROVENANCE_SHA256 = "1e3f766a9bf9e269a45e835cf2128a60f6ce62c1d3d018f758016e8338261974";
const MAX_KEY_NODES = 200;
const MAX_KEY_ALTERNATIVES = 400;
const MAX_KEY_GRAPH_BYTES = 256 * 1024;

export type KeySpecimenId = "kangaroo" | "brown-snake" | "blue-tongue" | "wombat";
export type KeyFeatureId = "body-covering" | "mammal-leg-form" | "reptile-limbs";
export type KeyTarget = `node:${string}` | `specimen:${KeySpecimenId}`;
export type KeyAlternative = Readonly<{ id: string; value: "yes" | "no" | string; statement: string; target: KeyTarget | string }>;
export type KeyNode = Readonly<{ id: string; feature: string; alternatives: readonly KeyAlternative[] }>;
export type KeyGraph = Readonly<{ rootId: string; declaredSpecimens: readonly KeySpecimenId[]; nodes: readonly KeyNode[] }>;
export type KeyIssue = Readonly<{ nodeId: string; alternativeId?: string; code: string; message: string }>;
export type KeyValidationReport = Readonly<{ valid: boolean; issues: readonly KeyIssue[]; resolutions: Readonly<Record<KeySpecimenId, KeySpecimenId | null>> }>;

export const KEY_SPECIMENS: readonly Readonly<{ id: KeySpecimenId; name: string; habitat: string; observation: string; features: Readonly<Record<KeyFeatureId, string>> }>[] = [
  { id: "kangaroo", name: "Eastern grey kangaroo", habitat: "South-eastern Australian learning set (not a live wildlife survey)", observation: "The supplied record describes hair/fur and hind legs larger than forelimbs.", features: { "body-covering": "hair-fur", "mammal-leg-form": "hind-larger", "reptile-limbs": "not-applicable" } },
  { id: "brown-snake", name: "Eastern brown snake", habitat: "South-eastern Australian learning set (not a live wildlife survey)", observation: "The supplied record describes body scales and no limbs.", features: { "body-covering": "scales", "mammal-leg-form": "not-applicable", "reptile-limbs": "none" } },
  { id: "blue-tongue", name: "Eastern blue-tongue lizard", habitat: "South-eastern Australian learning set (not a live wildlife survey)", observation: "The supplied record describes body scales and four side limbs.", features: { "body-covering": "scales", "mammal-leg-form": "not-applicable", "reptile-limbs": "four" } },
  { id: "wombat", name: "Common wombat", habitat: "South-eastern Australian learning set (not a live wildlife survey)", observation: "The supplied record describes hair/fur and short, stubby powerful legs.", features: { "body-covering": "hair-fur", "mammal-leg-form": "short-stubby", "reptile-limbs": "not-applicable" } },
] as const;

export const KEY_FEATURES: Readonly<Record<KeyFeatureId, Readonly<{ label: string; values: readonly [string, string]; statements: Readonly<Record<string, string>> }>>> = {
  "body-covering": { label: "Body covering described in the supplied record", values: ["hair-fur", "scales"], statements: { "hair-fur": "The supplied record describes hair/fur", scales: "The supplied record describes body scales" } },
  "mammal-leg-form": { label: "Mammal leg form described in the supplied record", values: ["hind-larger", "short-stubby"], statements: { "hind-larger": "The supplied record describes hind legs larger than forelimbs", "short-stubby": "The supplied record describes short, stubby powerful legs" } },
  "reptile-limbs": { label: "Reptile limbs described in the supplied record", values: ["four", "none"], statements: { four: "The supplied record describes four side limbs", none: "The supplied record describes no limbs" } },
};

export const INTERPRETER_KEY: KeyGraph = {
  rootId: "start", declaredSpecimens: KEY_SPECIMENS.map((specimen) => specimen.id), nodes: [
    { id: "start", feature: "body-covering", alternatives: [{ id: "start-hair", value: "hair-fur", statement: KEY_FEATURES["body-covering"].statements["hair-fur"]!, target: "node:mammal-legs" }, { id: "start-scales", value: "scales", statement: KEY_FEATURES["body-covering"].statements.scales!, target: "node:reptile-limbs" }] },
    { id: "mammal-legs", feature: "mammal-leg-form", alternatives: [{ id: "mammal-hind", value: "hind-larger", statement: KEY_FEATURES["mammal-leg-form"].statements["hind-larger"]!, target: "specimen:kangaroo" }, { id: "mammal-stubby", value: "short-stubby", statement: KEY_FEATURES["mammal-leg-form"].statements["short-stubby"]!, target: "specimen:wombat" }] },
    { id: "reptile-limbs", feature: "reptile-limbs", alternatives: [{ id: "reptile-four", value: "four", statement: KEY_FEATURES["reptile-limbs"].statements.four!, target: "specimen:blue-tongue" }, { id: "reptile-none", value: "none", statement: KEY_FEATURES["reptile-limbs"].statements.none!, target: "specimen:brown-snake" }] },
  ],
};

export type TraversalStep = Readonly<{ nodeId: string; alternativeId: string; correct: boolean }>;
export type TraversalState = Readonly<{ fixtureId: KeySpecimenId; currentNodeId: string | null; resolvedId: KeySpecimenId | null; path: readonly TraversalStep[]; repairs: number }>;
export function startTraversal(fixtureId: KeySpecimenId, graph: KeyGraph = INTERPRETER_KEY): TraversalState { return { fixtureId, currentNodeId: graph.rootId, resolvedId: null, path: [], repairs: 0 }; }
export function chooseAlternative(state: TraversalState, alternativeId: string, graph: KeyGraph = INTERPRETER_KEY): Readonly<{ state: TraversalState; diagnosis: string | null }> {
  if (!state.currentNodeId) return { state, diagnosis: "This specimen has already reached a result. Restart to trace another path." };
  const node = graph.nodes.find((item) => item.id === state.currentNodeId);
  const fixture = KEY_SPECIMENS.find((item) => item.id === state.fixtureId);
  const alternative = node?.alternatives.find((item) => item.id === alternativeId);
  if (!node || !fixture || !alternative || !isFeatureId(node.feature)) return { state, diagnosis: "That key choice is no longer available. Restart the bounded teaching key." };
  const expected = fixture.features[node.feature];
  const correct = alternative.value === expected;
  const next = followTarget(alternative.target, graph);
  const advanced: TraversalState = { ...state, currentNodeId: next.nodeId, resolvedId: next.specimenId, path: [...state.path, { nodeId: node.id, alternativeId, correct }] };
  return { state: advanced, diagnosis: correct ? null : `Observation check: ${KEY_FEATURES[node.feature].statements[expected]}. Compare the supplied evidence, then backtrack and repair this choice.` };
}
export function backtrack(state: TraversalState, graph: KeyGraph = INTERPRETER_KEY): TraversalState {
  const removed = state.path[state.path.length - 1]; const path = state.path.slice(0, -1); const currentNodeId = removed?.nodeId ?? graph.rootId;
  return { ...state, currentNodeId, resolvedId: null, path, repairs: state.repairs + 1 };
}

export function validateKeyGraph(graph: KeyGraph): KeyValidationReport {
  const issues: KeyIssue[] = []; const nodes = new Map<string, KeyNode>();
  if (!graph || typeof graph !== "object" || !Array.isArray(graph.nodes) || !Array.isArray(graph.declaredSpecimens) || typeof graph.rootId !== "string") return { valid: false, issues: [{ nodeId: "root", code: "malformed", message: "The key needs a root node, declared fixtures and node list." }], resolutions: emptyResolutions([]) };
  const graphBytes = safeJsonBytes(graph);
  if (graphBytes === null) return { valid: false, issues: [{ nodeId: "root", code: "malformed", message: "The key must be a finite JSON-safe graph." }], resolutions: emptyResolutions([]) };
  if (graphBytes > MAX_KEY_GRAPH_BYTES || graph.nodes.length > MAX_KEY_NODES) return { valid: false, issues: [{ nodeId: "root", code: "graph-too-large", message: `Keys are limited to ${MAX_KEY_NODES} nodes and 256 KB.` }], resolutions: emptyResolutions([]) };
  const alternativeCount = graph.nodes.reduce((total, node) => total + (record(node) && Array.isArray(node.alternatives) ? node.alternatives.length : 0), 0);
  if (alternativeCount > MAX_KEY_ALTERNATIVES) return { valid: false, issues: [{ nodeId: "root", code: "graph-too-large", message: `Keys are limited to ${MAX_KEY_ALTERNATIVES} alternatives.` }], resolutions: emptyResolutions([]) };
  if (!hasCompleteFeatureProvenance()) issues.push({ nodeId: "root", code: "missing-evidence-source", message: "The versioned provenance artifact is incomplete or malformed for a supplied specimen-feature-value." });
  for (const node of graph.nodes) {
    if (!node || typeof node !== "object" || !validId(node.id) || nodes.has(node.id)) { issues.push({ nodeId: (node as KeyNode | undefined)?.id || "unknown", code: "malformed", message: "Each node needs one unique, valid identifier." }); continue; }
    if (!isFeatureId(node.feature)) issues.push({ nodeId: node.id, code: "unsupported-feature", message: "Use one supplied observable feature; hidden features, geography, behaviour and season are not evidence in this key." });
    if (subjectiveFeature(node.feature)) issues.push({ nodeId: node.id, code: "subjective-threshold", message: "Subjective size needs a numeric threshold and units; use a supplied observable feature instead." });
    if (!Array.isArray(node.alternatives)) { issues.push({ nodeId: node.id, code: "malformed", message: "A node needs an alternatives array." }); continue; }
    if ((node.alternatives as readonly unknown[]).some((alternative: unknown) => !alternative || typeof alternative !== "object" || typeof (alternative as KeyAlternative).target !== "string" || typeof (alternative as KeyAlternative).statement !== "string" || typeof (alternative as KeyAlternative).id !== "string")) { issues.push({ nodeId: node.id, code: "malformed", message: "Each alternative must be a complete structured record." }); continue; }
    nodes.set(node.id, node);
    if (node.alternatives.length !== 2) issues.push({ nodeId: node.id, code: "alternatives", message: "A dichotomous node must have exactly two alternatives." });
    const alternatives = node.alternatives as readonly KeyAlternative[];
    const values = alternatives.map((alternative) => alternative.value);
    const knownFeature: KeyFeatureId | null = typeof node.feature === "string" && Object.hasOwn(KEY_FEATURES, node.feature) ? node.feature as KeyFeatureId : null;
    const allowed: readonly string[] = knownFeature ? KEY_FEATURES[knownFeature].values : [];
    if (new Set(values).size !== values.length || values.length !== allowed.length || values.some((value) => !allowed.includes(value))) issues.push({ nodeId: node.id, code: "ambiguous", message: "Alternatives must use each supplied, mutually exclusive value for this one feature exactly once." });
    for (const alternative of alternatives) {
      if (!alternative || typeof alternative !== "object" || !validId(alternative.id) || typeof alternative.statement !== "string" || !alternative.statement.trim() || typeof alternative.target !== "string") { issues.push({ nodeId: node.id, alternativeId: alternative?.id, code: "malformed", message: "Each alternative needs an id, observable statement and valid target." }); continue; }
      if (alternative.statement.trim().length > 160) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "malformed", message: "Alternative statements are limited to 160 characters." });
      if (containsForbidden(alternative.statement)) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "unsupported-feature", message: "This alternative relies on geography, behaviour, season or a hidden feature without supplied evidence." });
      if (subjectiveFeature(alternative.statement)) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "subjective-threshold", message: "Subjective size claims need a threshold and units." });
      const featureId: KeyFeatureId | null = typeof node.feature === "string" && Object.hasOwn(KEY_FEATURES, node.feature) ? node.feature as KeyFeatureId : null;
      const expectedStatement = featureId ? KEY_FEATURES[featureId].statements[alternative.value] ?? null : null;
      if (featureId && alternative.statement.trim() !== expectedStatement) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "different-feature", message: "Each alternative must state the selected node feature and its Yes/No condition." });
    }
    if (node.alternatives[0]?.statement.trim().toLowerCase() === node.alternatives[1]?.statement.trim().toLowerCase()) issues.push({ nodeId: node.id, code: "identical", message: "The two alternatives cannot be identical." });
  }
  if (!nodes.has(graph.rootId)) issues.push({ nodeId: graph.rootId || "root", code: "missing-root", message: "The declared root must name an existing node." });
  const declared = new Set<KeySpecimenId>();
  for (const id of graph.declaredSpecimens) { if (!KEY_SPECIMENS.some((fixture) => fixture.id === id) || declared.has(id)) issues.push({ nodeId: "root", code: "declared-set", message: "The declared set must contain each supplied teaching specimen once and no undeclared specimen." }); declared.add(id); }
  if (declared.size === 0) issues.push({ nodeId: "root", code: "declared-set", message: "Declare at least one supplied teaching specimen; this key cannot make a universal claim." });
  for (const node of nodes.values()) for (const alternative of node.alternatives) {
    if (alternative.target.startsWith("node:") && !nodes.has(alternative.target.slice(5))) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "missing-target", message: "This alternative points to a node that does not exist." });
    if (alternative.target.startsWith("specimen:") && !declared.has(alternative.target.slice(9) as KeySpecimenId)) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "undeclared-specimen", message: "Terminal targets must be declared teaching specimens." });
    if (!alternative.target.startsWith("node:") && !alternative.target.startsWith("specimen:")) issues.push({ nodeId: node.id, alternativeId: alternative.id, code: "malformed-target", message: "Targets must be a node or declared specimen." });
  }
  const reachable = reachableNodes(graph.rootId, nodes); for (const id of nodes.keys()) if (!reachable.has(id)) issues.push({ nodeId: id, code: "unreachable", message: "This node is unreachable from the root." });
  if (hasCycle(graph.rootId, nodes)) issues.push({ nodeId: graph.rootId, code: "cycle", message: "A key path cannot loop back to an earlier node." });
  const resolutions = emptyResolutions(KEY_SPECIMENS.map((specimen) => specimen.id));
  for (const fixture of KEY_SPECIMENS) {
    if (!declared.has(fixture.id)) continue;
    const result = resolveFixture(graph.rootId, nodes, fixture.id);
    resolutions[fixture.id] = result;
    if (!result) issues.push({ nodeId: graph.rootId, code: "unresolved", message: `${fixture.name} does not resolve exactly once through this key.` });
    else if (result !== fixture.id) issues.push({ nodeId: graph.rootId, code: "wrong-resolution", message: `${fixture.name} resolves to a different declared specimen.` });
  }
  const terminalCounts = new Map<KeySpecimenId, number>(); for (const node of nodes.values()) for (const alternative of node.alternatives) if (alternative.target.startsWith("specimen:")) { const id = alternative.target.slice(9) as KeySpecimenId; terminalCounts.set(id, (terminalCounts.get(id) ?? 0) + 1); }
  for (const id of declared) if ((terminalCounts.get(id) ?? 0) !== 1) issues.push({ nodeId: "root", code: "duplicate-resolution", message: `${KEY_SPECIMENS.find((fixture) => fixture.id === id)?.name ?? id} must have exactly one terminal resolution.` });
  return { valid: issues.length === 0, issues, resolutions };
}

export function isKeyInterpretationResponse(value: unknown): value is Readonly<Record<string, unknown>> {
  if (!record(value) || !exact(value, ["fixtureId", "path", "repairs", "resolvedId", "keyVersion"]) || !KEY_SPECIMENS.some((item) => item.id === value.fixtureId) || value.resolvedId !== value.fixtureId || value.keyVersion !== "south-east-learning-set-v1" || !Array.isArray(value.path) || typeof value.repairs !== "number" || !Number.isInteger(value.repairs) || value.repairs < 0 || value.repairs > 20) return false;
  if (value.path.length === 0 || value.path.length > INTERPRETER_KEY.nodes.length) return false;
  let state = startTraversal(value.fixtureId as KeySpecimenId);
  for (const step of value.path) {
    if (!record(step) || !exact(step, ["nodeId", "alternativeId", "correct"]) || typeof step.nodeId !== "string" || typeof step.alternativeId !== "string" || step.correct !== true || state.currentNodeId !== step.nodeId) return false;
    const result = chooseAlternative(state, step.alternativeId);
    if (result.diagnosis || !result.state.path.at(-1)?.correct) return false;
    state = result.state;
  }
  return state.resolvedId === value.fixtureId && state.resolvedId === value.resolvedId;
}
export function isKeyBuilderResponse(value: unknown): value is Readonly<Record<string, unknown>> {
  if (!record(value) || !exact(value, ["graph", "report", "fingerprint", "declaredSet"]) || value.declaredSet !== "south-east-learning-set-v1" || typeof value.fingerprint !== "string" || !record(value.graph)) return false;
  const graph = value.graph as unknown as KeyGraph; const report = validateKeyGraph(graph); return report.valid && canonicalJson(value.report) === canonicalJson(report) && keyGraphFingerprint(graph) === value.fingerprint;
}
export function keyInterpretationFingerprint(response: Readonly<Record<string, unknown>>): string { return canonicalJson(response); }
export function keyGraphFingerprint(graph: KeyGraph): string {
  const source: Record<string, unknown> = record(graph) ? graph : {};
  const declared = Array.isArray(source.declaredSpecimens) ? [...source.declaredSpecimens].map(canonicalValue).sort(compareCanonical) : [];
  const nodes = Array.isArray(source.nodes) ? source.nodes.map((node) => {
    const item = record(node) ? node : {};
    const alternatives = Array.isArray(item.alternatives) ? item.alternatives.map((alternative) => {
      const value = record(alternative) ? alternative : {};
      return { id: canonicalValue(value.id), value: canonicalValue(value.value), statement: canonicalValue(value.statement), target: canonicalValue(value.target) };
    }).sort(compareCanonical) : [];
    return { id: canonicalValue(item.id), feature: canonicalValue(item.feature), alternatives };
  }).sort(compareCanonical) : [];
  return canonicalJson({ rootId: canonicalValue(source.rootId), declaredSpecimens: declared, nodes });
}
function isFeatureId(value: string): value is KeyFeatureId { return value in KEY_FEATURES; }
function validId(value: string | undefined): boolean { return typeof value === "string" && /^[a-z][a-z0-9-]{1,48}$/.test(value); }
function subjectiveFeature(value: string): boolean { return /\b(big|small|large|tiny)\b/i.test(value) && !/\b\d+(?:\.\d+)?\s*(?:mm|cm|m)\b/i.test(value); }
function containsForbidden(value: string): boolean { return /\b(where|habitat|geograph|behav|hunts?|eats?|season|winter|summer|inside|hidden|dna)\b/i.test(value); }
function followTarget(target: string, graph: KeyGraph): Readonly<{ nodeId: string | null; specimenId: KeySpecimenId | null }> { return target.startsWith("node:") ? { nodeId: graph.nodes.some((node) => node.id === target.slice(5)) ? target.slice(5) : null, specimenId: null } : target.startsWith("specimen:") ? { nodeId: null, specimenId: target.slice(9) as KeySpecimenId } : { nodeId: null, specimenId: null }; }
function reachableNodes(root: string, nodes: Map<string, KeyNode>): Set<string> { const found = new Set<string>(); const pending = nodes.has(root) ? [root] : []; while (pending.length) { const id = pending.pop()!; if (found.has(id)) continue; found.add(id); for (const alternative of nodes.get(id)?.alternatives ?? []) if (alternative.target.startsWith("node:") && nodes.has(alternative.target.slice(5))) pending.push(alternative.target.slice(5)); } return found; }
function hasCycle(root: string, nodes: Map<string, KeyNode>): boolean { if (!nodes.has(root)) return false; const state = new Map<string, 0 | 1 | 2>(); const stack: Array<{ id: string; index: number }> = [{ id: root, index: 0 }]; state.set(root, 1); while (stack.length) { const frame = stack.at(-1)!; const alternatives = nodes.get(frame.id)?.alternatives ?? []; if (frame.index >= alternatives.length) { state.set(frame.id, 2); stack.pop(); continue; } frame.index += 1; const target = alternatives[frame.index - 1]?.target; if (!target?.startsWith("node:") || !nodes.has(target.slice(5))) continue; const next = target.slice(5); if (state.get(next) === 1) return true; if (state.get(next) !== 2) { state.set(next, 1); stack.push({ id: next, index: 0 }); } } return false; }
function resolveFixture(rootId: string, nodes: Map<string, KeyNode>, fixtureId: KeySpecimenId): KeySpecimenId | null { const fixture = KEY_SPECIMENS.find((item) => item.id === fixtureId); if (!fixture) return null; const visited = new Set<string>(); let current = rootId; for (let i = 0; i < nodes.size + 1; i += 1) { if (visited.has(current)) return null; visited.add(current); const node = nodes.get(current); const featureId = node && isFeatureId(node.feature) ? node.feature : null; if (!node || !featureId) return null; const pick = node.alternatives.find((alternative) => alternative.value === fixture.features[featureId]); if (!pick) return null; if (pick.target.startsWith("specimen:")) return pick.target.slice(9) as KeySpecimenId; if (!pick.target.startsWith("node:")) return null; current = pick.target.slice(5); } return null; }
function emptyResolutions(ids: readonly KeySpecimenId[]): Record<KeySpecimenId, KeySpecimenId | null> { return Object.fromEntries(ids.map((id) => [id, null])) as Record<KeySpecimenId, KeySpecimenId | null>; }
function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function exact(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); return actual.length === keys.length && actual.every((key, index) => key === [...keys].sort()[index]); }
function safeJsonBytes(value: unknown): number | null { try { return new TextEncoder().encode(JSON.stringify(value)).byteLength; } catch { return null; } }
function canonicalValue(value: unknown): unknown { if (Array.isArray(value)) return value.map(canonicalValue); if (record(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalValue(value[key]) ])); return value === undefined ? null : value; }
function canonicalJson(value: unknown): string { try { return JSON.stringify(canonicalValue(value)); } catch { return '"[invalid]"'; } }
function compareCanonical(a: unknown, b: unknown): number { return canonicalJson(a).localeCompare(canonicalJson(b)); }
const provenanceRecordKeys = ["specimenId", "featureId", "value", "sourceOrganisation", "sourceTitle", "sourceUrl", "publishedOrUpdatedDate", "accessedAt", "attributionLicenceNote", "evidenceBasis", "evidenceLocator", "reviewStatus", "reviewedAt"] as const;
type ProvenanceRecord = Readonly<Record<(typeof provenanceRecordKeys)[number], unknown>>;

/** Strictly guards the shipped, versioned source artifact before a key can validate. */
export function hasCompleteFeatureProvenance(): boolean {
  if (!record(provenanceArtifact) || !exact(provenanceArtifact, ["schema", "version", "dataset", "records"]) || provenanceArtifact.schema !== "lifelens.key-provenance" || provenanceArtifact.version !== 1 || provenanceArtifact.dataset !== "lifelens-south-east-key-v1" || !Array.isArray(provenanceArtifact.records)) return false;
  const required = KEY_SPECIMENS.flatMap((specimen) => (Object.keys(specimen.features) as KeyFeatureId[]).flatMap((feature) => {
    const value = specimen.features[feature];
    return value === "not-applicable" ? [] : [{ specimenId: specimen.id, featureId: feature, value }];
  }));
  if (provenanceArtifact.records.length !== required.length) return false;
  const identities = new Set<string>();
  return provenanceArtifact.records.every((candidate) => {
    if (!record(candidate) || !exact(candidate, provenanceRecordKeys)) return false;
    const source = candidate as ProvenanceRecord;
    if (!required.some((item) => item.specimenId === source.specimenId && item.featureId === source.featureId && item.value === source.value)) return false;
    const identity = `${source.specimenId}|${source.featureId}|${source.value}`;
    if (identities.has(identity)) return false;
    identities.add(identity);
    const metadata = [source.sourceOrganisation, source.sourceTitle, source.attributionLicenceNote, source.evidenceBasis, source.evidenceLocator];
    if (!metadata.every((value) => typeof value === "string" && value.trim().length > 0 && value.length <= 500)) return false;
    if (typeof source.sourceUrl !== "string" || !/^https:\/\/.+/.test(source.sourceUrl) || source.sourceUrl.length > 500) return false;
    if (typeof source.publishedOrUpdatedDate !== "string" || !(/^(?:\d{4}-\d{2}-\d{2}|not-stated)$/.test(source.publishedOrUpdatedDate))) return false;
    if (typeof source.accessedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(source.accessedAt)) return false;
    if (source.reviewStatus !== "reviewed" && source.reviewStatus !== "pending") return false;
    return source.reviewStatus === "reviewed" ? typeof source.reviewedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(source.reviewedAt) : source.reviewedAt === null;
  }) && identities.size === required.length;
}
