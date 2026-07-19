import releasedConfig from "@/src/data/prepared-slides-config.json" with { type: "json" };

export const PREPARED_SLIDES_OUTCOME = "3.2.11" as const;
export const PREPARED_SLIDES_ACTIVITY_VERSION = "stage-5.1" as const;
export const PREPARED_SLIDES_CONFIG_SCHEMA = "lifelens.prepared-slides-config" as const;
export const PREPARED_SLIDES_RECORD_SCHEMA = "lifelens.prepared-slides-record" as const;

export type PreparedSlideCategoryId = "animal-epithelial" | "plant-conducting-tissue";
export type PreparedSlidesConfig = Readonly<{
  schema: typeof PREPARED_SLIDES_CONFIG_SCHEMA;
  version: 1;
  activityVersion: typeof PREPARED_SLIDES_ACTIVITY_VERSION;
  outcome: typeof PREPARED_SLIDES_OUTCOME;
  categories: readonly Readonly<{ id: PreparedSlideCategoryId; label: string; kind: "animal" | "plant"; visibleFeatures: readonly string[] }>[];
  safety: readonly string[];
  provenance: Readonly<{ sourceTitle: string; scope: string; sha256: string }>;
}>;

export const PREPARED_SLIDES_CONFIG = releasedConfig as PreparedSlidesConfig;
export const PREPARED_SLIDES_CONFIG_SHA256 = PREPARED_SLIDES_CONFIG.provenance.sha256;
/** Fixed digest of the released JSON file bytes; the sidecar and CI test must match it. */
export const PREPARED_SLIDES_CONFIG_FILE_SHA256 = "e6bf764a69760489fab9627f1e94ab1ee5de1eacd70cefb3ab2704e58bf345ae" as const;
export const preparedSlideCategories = PREPARED_SLIDES_CONFIG.categories;

export type PreparedSlidesResponse = Readonly<{
  configSha256: string;
  localGroupLabel: string;
  sessionLabel: string;
  procedureReference: string;
  aim: string;
  variables: Readonly<{ compared: string; controlledConditions: string }>;
  methodRecord: string;
  safetyRecord: string;
  observations: readonly Readonly<{ categoryId: PreparedSlideCategoryId; visibility: "observed" | "not-visible" | "uncertain"; text: string; magnificationOrScale: string }> [];
  drawings: readonly Readonly<{ categoryId: PreparedSlideCategoryId; title: string; features: readonly string[]; note: string; magnificationOrScale: string }> [];
  comparison: Readonly<{ text: string; limitations: string }>;
  conclusion: Readonly<{ text: string; limitations: string }>;
}>;

export type PreparedSlidesRecord = Readonly<{
  id: string;
  schema: typeof PREPARED_SLIDES_RECORD_SCHEMA;
  version: 1;
  activityVersion: typeof PREPARED_SLIDES_ACTIVITY_VERSION;
  outcome: typeof PREPARED_SLIDES_OUTCOME;
  createdAt: string;
  response: PreparedSlidesResponse;
}>;

const responseKeys = ["configSha256", "localGroupLabel", "sessionLabel", "procedureReference", "aim", "variables", "methodRecord", "safetyRecord", "observations", "drawings", "comparison", "conclusion"] as const;
const unsafe = /\b(?:cult(?:ure|uring)|collect(?:ed|ing)\s+(?:a\s+)?sample|stain(?:ing|ed)?\s+(?:recipe|method)|swab|cheek\s+sample|onion\s+sample)\b/i;
const absenceInference = /(?:not\s+(?:visible|seen|observed).{0,80}\b(?:therefore|so|means?|proves?).{0,80}\b(?:absen(?:t|ce)|no\s+(?:cells|features|evidence))|\b(?:absen(?:t|ce)|no\s+(?:cells|features|evidence)).{0,80}\b(?:because|as).{0,80}\bnot\s+(?:visible|seen|observed))/i;
const absenceClaim = /\b(?:absent|absence|no\s+(?:cells?|features?|structures?|evidence))\b/i;
const personal = /(?:@|https?:\/\/|\b(?:name|student|class|email|phone|address|school)\b)/i;

export function preparedSlidesConfigIntegrity(config: PreparedSlidesConfig = PREPARED_SLIDES_CONFIG): boolean {
  if (!exactKeys(config as unknown as Record<string, unknown>, ["schema", "version", "activityVersion", "outcome", "categories", "safety", "provenance"])) return false;
  if (config.schema !== PREPARED_SLIDES_CONFIG_SCHEMA || config.version !== 1 || config.activityVersion !== PREPARED_SLIDES_ACTIVITY_VERSION || config.outcome !== PREPARED_SLIDES_OUTCOME) return false;
  if (config.categories.length !== 2 || new Set(config.categories.map((category) => category.id)).size !== 2 || config.safety.length !== 3) return false;
  if (!config.categories.every((category) => exactKeys(category as unknown as Record<string, unknown>, ["id", "label", "kind", "visibleFeatures"]) && category.visibleFeatures.length === 4)) return false;
  if (!exactKeys(config.provenance as unknown as Record<string, unknown>, ["sourceTitle", "scope", "sha256"])) return false;
  const canonical = JSON.stringify({ schema: config.schema, version: config.version, activityVersion: config.activityVersion, outcome: config.outcome, categories: config.categories, safety: config.safety, provenance: { sourceTitle: config.provenance.sourceTitle, scope: config.provenance.scope } });
  return /^sha256:[a-f0-9]{64}$/.test(config.provenance.sha256) && config.provenance.sha256 === `sha256:${sha256(canonical)}`;
}

export function validatePreparedSlidesResponse(value: unknown): readonly string[] {
  const errors: string[] = [];
  if (!record(value) || !exactKeys(value, responseKeys)) return ["The practical record has unsupported or missing fields."];
  if (!preparedSlidesConfigIntegrity()) errors.push("The released prepared-slide configuration failed its SHA-256 integrity check.");
  if (value.configSha256 !== PREPARED_SLIDES_CONFIG_SHA256) errors.push("The practical record is tied to a different or tampered released configuration.");
  for (const field of ["localGroupLabel", "sessionLabel", "procedureReference", "aim", "methodRecord", "safetyRecord"] as const) validateLocalLabel(field, value[field], errors);
  if (!record(value.variables) || !exactKeys(value.variables, ["compared", "controlledConditions"])) errors.push("Variables need a compared feature and a controlled-conditions record.");
  else { validateLocalLabel("variables.compared", value.variables.compared, errors); validateLocalLabel("variables.controlledConditions", value.variables.controlledConditions, errors); }
  if (!Array.isArray(value.observations) || value.observations.length !== 2) errors.push("Record exactly two observations, one for each released category.");
  if (!Array.isArray(value.drawings) || value.drawings.length !== 2) errors.push("Record exactly two structured drawings, one for each released category.");
  const expected = new Set<PreparedSlideCategoryId>(["animal-epithelial", "plant-conducting-tissue"]);
  if (Array.isArray(value.observations)) value.observations.forEach((item, index) => validateObservation(item, index, errors));
  if (Array.isArray(value.drawings)) value.drawings.forEach((item, index) => validateDrawing(item, index, errors));
  const observedCategories = Array.isArray(value.observations) ? value.observations.map((item) => record(item) ? item.categoryId : "") : [];
  const drawingCategories = Array.isArray(value.drawings) ? value.drawings.map((item) => record(item) ? item.categoryId : "") : [];
  if (new Set(observedCategories).size !== 2 || ![...expected].every((id) => observedCategories.includes(id))) errors.push("Observations must cover each released category exactly once.");
  if (new Set(drawingCategories).size !== 2 || ![...expected].every((id) => drawingCategories.includes(id))) errors.push("Structured drawings must cover each released category exactly once.");
  validateBoundedConclusion("comparison", value.comparison, /\b(?:both|whereas|different|similar)\b/i, "Comparison must state a visible similarity or difference.", errors);
  validateBoundedConclusion("conclusion", value.conclusion, /\b(?:observ|show|support|suggest)\b/i, "Conclusion must connect cautiously to recorded observations.", errors);
  return errors;
}

export function isPreparedSlidesRecord(value: unknown, now = new Date()): value is PreparedSlidesRecord {
  if (!record(value) || !exactKeys(value, ["id", "schema", "version", "activityVersion", "outcome", "createdAt", "response"])) return false;
  if (typeof value.id !== "string" || !/^ps-[A-Za-z0-9-]{8,160}$/.test(value.id) || value.schema !== PREPARED_SLIDES_RECORD_SCHEMA || value.version !== 1 || value.activityVersion !== PREPARED_SLIDES_ACTIVITY_VERSION || value.outcome !== PREPARED_SLIDES_OUTCOME || !exactIso(value.createdAt)) return false;
  if (Date.parse(value.createdAt) > now.getTime() + 5 * 60_000) return false;
  return validatePreparedSlidesResponse(value.response).length === 0;
}

export function createPreparedSlidesRecord(response: PreparedSlidesResponse, now = new Date()): PreparedSlidesRecord {
  const errors = validatePreparedSlidesResponse(response); if (errors.length) throw new Error(`Prepared-slide record is invalid: ${errors[0]}`);
  return { id: `ps-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${now.getTime()}-${Math.random().toString(36).slice(2)}`}`, schema: PREPARED_SLIDES_RECORD_SCHEMA, version: 1, activityVersion: PREPARED_SLIDES_ACTIVITY_VERSION, outcome: PREPARED_SLIDES_OUTCOME, createdAt: now.toISOString(), response };
}

export function preparedSlidesFingerprint(recordValue: PreparedSlidesRecord): string { return JSON.stringify(recordValue.response); }

function validateLocalLabel(field: string, value: unknown, errors: string[]): void {
  if (typeof value !== "string" || value.trim().length < 4 || Array.from(value).length > 500) { errors.push(`${field} needs 4 to 500 characters.`); return; }
  if (unsafe.test(value) || absenceInference.test(value)) errors.push(`${field} includes unsafe practical instructions or infers absence from a limited observation.`);
  if (["localGroupLabel", "sessionLabel"].includes(field) && personal.test(value)) errors.push(`${field} must be a local non-personal label, not personal or school information.`);
}
function validateObservation(value: unknown, index: number, errors: string[]): void { if (!record(value) || !exactKeys(value, ["categoryId", "visibility", "text", "magnificationOrScale"]) || !category(value.categoryId) || !["observed", "not-visible", "uncertain"].includes(String(value.visibility)) || typeof value.text !== "string" || value.text.trim().length < 12 || Array.from(value.text).length > 1200 || !validMagnificationOrScale(value.magnificationOrScale)) { errors.push(`Observation ${index + 1} needs a released category, visible/not-visible/uncertain status, 12 to 1,200 characters and a magnification or approved scale.`); return; } if (unsafe.test(value.text) || unsafe.test(String(value.magnificationOrScale)) || absenceInference.test(value.text) || (value.visibility !== "observed" && absenceClaim.test(value.text))) errors.push(`Observation ${index + 1} must not infer absence from not-visible or uncertain evidence or include unsafe instructions.`); }
function validateDrawing(value: unknown, index: number, errors: string[]): void { if (!record(value) || !exactKeys(value, ["categoryId", "title", "features", "note", "magnificationOrScale"]) || !category(value.categoryId) || typeof value.title !== "string" || value.title.trim().length < 4 || typeof value.note !== "string" || value.note.trim().length < 8 || !validMagnificationOrScale(value.magnificationOrScale) || !Array.isArray(value.features) || value.features.length < 2 || value.features.length > 4 || !value.features.every((feature) => typeof feature === "string")) { errors.push(`Structured drawing ${index + 1} needs a released category, title, two to four features, drawing note and magnification or approved scale.`); return; } const allowed = new Set(category(value.categoryId)!.visibleFeatures); if (new Set(value.features).size !== value.features.length || value.features.some((feature) => !allowed.has(feature))) errors.push(`Structured drawing ${index + 1} includes a feature outside its released category.`); if (unsafe.test(value.title) || unsafe.test(value.note) || unsafe.test(String(value.magnificationOrScale)) || absenceInference.test(value.title) || absenceInference.test(value.note) || absenceClaim.test(value.title)) errors.push(`Structured drawing ${index + 1} contains unsafe practical language or an absence inference.`); }
function validateBoundedConclusion(label: string, value: unknown, required: RegExp, requiredMessage: string, errors: string[]): void { if (!record(value) || !exactKeys(value, ["text", "limitations"]) || typeof value.text !== "string" || typeof value.limitations !== "string") { errors.push(`${label} needs text and one or more limitations.`); return; } validateLocalLabel(`${label}.text`, value.text, errors); validateLocalLabel(`${label}.limitations`, value.limitations, errors); if (!required.test(value.text)) errors.push(requiredMessage); if (!/\b(?:limited|only|uncertain|not visible|not-visible|prepared|section|field)\b/i.test(value.limitations)) errors.push(`${label} limitations must state a boundary on this record.`); }
function validMagnificationOrScale(value: unknown): boolean { return typeof value === "string" && (/^(?:40|100|400)×$/.test(value.trim()) || /^approved scale:\s*[^\n]{3,80}$/i.test(value.trim())); }
function category(value: unknown) { return typeof value === "string" ? preparedSlideCategories.find((item) => item.id === value) : undefined; }
function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; }
function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
function exactIso(value: unknown): value is string { return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && new Date(value).toISOString() === value; }

// Small deterministic SHA-256 implementation keeps integrity verification pure and usable offline.
function sha256(text: string): string { const bytes = new TextEncoder().encode(text); const bits = bytes.length * 8; const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6); padded.set(bytes); padded[bytes.length] = 128; const view = new DataView(padded.buffer); view.setUint32(padded.length - 4, bits >>> 0); view.setUint32(padded.length - 8, Math.floor(bits / 0x100000000)); let h: [number, number, number, number, number, number, number, number] = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]; const k: number[] = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]; for (let offset = 0; offset < padded.length; offset += 64) { const w: number[] = Array(64).fill(0); for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4); for (let i = 16; i < 64; i++) { const a = w[i - 15]!, b = w[i - 2]!; w[i] = (((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ (a >>> 3)) + w[i - 16]! + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ (b >>> 10)) + w[i - 7]!) >>> 0; } let [a,b,c,d,e,f,g,hh] = h; for (let i = 0; i < 64; i++) { const s1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7), ch = (e & f) ^ (~e & g), t1 = (hh + s1 + ch + k[i]! + w[i]!) >>> 0, s0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10), maj = (a & b) ^ (a & c) ^ (b & c), t2 = (s0 + maj) >>> 0; hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0; } h = [(h[0] + a) >>> 0, (h[1] + b) >>> 0, (h[2] + c) >>> 0, (h[3] + d) >>> 0, (h[4] + e) >>> 0, (h[5] + f) >>> 0, (h[6] + g) >>> 0, (h[7] + hh) >>> 0]; } return h.map((part) => part.toString(16).padStart(8, "0")).join(""); }
