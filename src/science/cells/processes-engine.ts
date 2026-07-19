import provenance from "@/src/data/cell-processes-provenance.json" with { type: "json" };
import { hasCompleteTextAttempt } from "@/src/assessment/attempt-validity";

export const CELL_PROCESSES_OUTCOME = "3.2.6" as const;
export const CELL_PROCESSES_ACTIVITY_VERSION = "cell-processes-v1" as const;
export const CELL_PROCESSES_PROVENANCE_SHA256 = "dbfc28ec9786eb0e48aada035ca919285098f144dd23373b698d64116c1b54f8" as const;
export const CELL_PROCESS_SOURCES = provenance.sources;
export const CELL_PROCESS_CLAIMS = provenance.claims;
export const CELL_PROCESS_REVIEW = { checkedAt: provenance.checkedAt, reviewStatus: provenance.reviewStatus as "pending", reviewedAt: provenance.reviewedAt as null, scopeNote: provenance.scopeNote } as const;
export const CELL_PROCESSES = provenance.processes as readonly Readonly<{
  id: "photosynthesis" | "cellular-respiration";
  label: string;
  location: "chloroplasts" | "mitochondria";
  matterInputs: readonly string[];
  matterOutputs: readonly string[];
  energyModel: string;
  occurrence: string;
  sourceIds: readonly string[];
}>[];
export type CellProcessId = (typeof CELL_PROCESSES)[number]["id"];
export type ProcessMapEntry = Readonly<{ location: string; matterInputs: string; matterOutputs: string; energyTransfer: string; plant: string; animal: string }>;
type Base = Readonly<{ activityVersion: typeof CELL_PROCESSES_ACTIVITY_VERSION; provenanceSha256: typeof CELL_PROCESSES_PROVENANCE_SHA256 }>;
export type ProcessMapResponse = Base & Readonly<{ mapping: Readonly<Record<CellProcessId, ProcessMapEntry>> }>;
export type ProcessCorrectionResponse = Base & Readonly<{ explanation: string; limitation: string; supportUsed: "none" | "prompt" | "hint"; workedExampleSeen: boolean }>;
export type ProcessAssessment = Readonly<{ ok: boolean; valid: boolean; issues: readonly string[]; messages: readonly string[] }>;

export const PROCESS_MAP_OPTIONS = {
  locations: ["chloroplasts", "mitochondria", "cell membrane"],
  matterInputs: ["carbon dioxide + water", "glucose + oxygen", "light energy + soil"],
  matterOutputs: ["glucose + oxygen", "carbon dioxide + water", "energy + food"],
  energyTransfer: ["light to chemical stores", "food molecules to cell activities", "energy is created"],
  plant: ["yes", "no"],
  animal: ["yes", "no"],
} as const;

const expected: Readonly<Record<CellProcessId, ProcessMapEntry>> = {
  photosynthesis: { location: "chloroplasts", matterInputs: "carbon dioxide + water", matterOutputs: "glucose + oxygen", energyTransfer: "light to chemical stores", plant: "yes", animal: "no" },
  "cellular-respiration": { location: "mitochondria", matterInputs: "glucose + oxygen", matterOutputs: "carbon dioxide + water", energyTransfer: "food molecules to cell activities", plant: "yes", animal: "yes" },
};

export function emptyProcessMap(): Record<CellProcessId, ProcessMapEntry> {
  const blank = { location: "", matterInputs: "", matterOutputs: "", energyTransfer: "", plant: "", animal: "" };
  return { photosynthesis: { ...blank }, "cellular-respiration": { ...blank } };
}
export function assessProcessMap(value: unknown): ProcessAssessment {
  if (!plain(value) || (!exact(value, ["mapping"]) && !exact(value, ["activityVersion", "provenanceSha256", "mapping"])) || !plain(value.mapping) || !exact(value.mapping, CELL_PROCESSES.map((x) => x.id))) return fail("Complete both process models before checking.");
  const issues: string[] = [];
  for (const process of CELL_PROCESSES) {
    const entry = (value.mapping as Record<string, unknown>)[process.id];
    if (!plain(entry) || !exact(entry, ["location", "matterInputs", "matterOutputs", "energyTransfer", "plant", "animal"])) { issues.push(`${process.id}:structure`); continue; }
    for (const key of Object.keys(expected[process.id]) as (keyof ProcessMapEntry)[]) if (entry[key] !== expected[process.id][key]) issues.push(`${process.id}:${key}`);
  }
  return issues.length ? { ok: false, valid: true, issues, messages: [...new Set(issues.map((issue) => issue.includes("energyTransfer") ? "Keep matter inputs and outputs separate from energy transfer." : issue.startsWith("photosynthesis") ? "Recheck photosynthesis in chloroplasts, including where it occurs." : "Recheck cellular respiration in mitochondria; plants and animals both respire."))] } : pass();
}

export function assessProcessCorrection(value: unknown): ProcessAssessment {
  if (!plain(value) || (!exact(value, ["explanation", "limitation", "supportUsed", "workedExampleSeen"]) && !exact(value, ["activityVersion", "provenanceSha256", "explanation", "limitation", "supportUsed", "workedExampleSeen"])) || typeof value.explanation !== "string" || typeof value.limitation !== "string" || !["none", "prompt", "hint"].includes(String(value.supportUsed)) || typeof value.workedExampleSeen !== "boolean") return fail("Use the explanation, limitation and declared support fields only.");
  const t = value.explanation.toLowerCase().replace(/\s+/g, " "), l = value.limitation.toLowerCase(), issues: string[] = [];
  const valid = hasCompleteTextAttempt([value.explanation, value.limitation]);
  const sentences = t.split(/[.!?]/).map((sentence) => sentence.trim()).filter(Boolean);
  const photosynthesisWindow = processWindow(sentences, /photosynth|chloroplast/);
  const respirationWindow = processWindow(sentences, /cellular respir|mitochond/);
  if (t.length < 180 || !/photosynth/.test(photosynthesisWindow) || !/chloroplast/.test(photosynthesisWindow) || !directedPhotosynthesis(photosynthesisWindow) || !/(light).{0,70}(chemical|stored|store|transfer)/.test(photosynthesisWindow) || negatesDirection(photosynthesisWindow, /carbon dioxide|co2/, /glucose|sugar/) || /photosynth.{0,100}(?:does not|doesn't|never|cannot|fails? to|failed to).{0,45}(?:use|produce|make|transfer)|light energy.{0,35}(?:is not|isn't|never|cannot be|fails? to|failed to).{0,25}(?:transfer|store)/.test(photosynthesisWindow)) issues.push("photosynthesis");
  if (!/respir/.test(respirationWindow) || !/mitochond/.test(respirationWindow) || !directedRespiration(respirationWindow) || !/(food|glucose).{0,100}(cell activit|transfer|usable)/.test(respirationWindow) || negatesDirection(respirationWindow, /glucose|sugar/, /carbon dioxide/) || /respir.{0,100}(?:does not|doesn't|never|cannot|fails? to|failed to).{0,45}(?:use|produce|make|transfer)|energy.{0,35}(?:is not|isn't|never|cannot be|fails? to|failed to).{0,25}(?:transfer|become usable)/.test(respirationWindow)) issues.push("respiration");
  if (!statesPlantProcesses(sentences)) issues.push("plants-both");
  if (!statesAnimalProcesses(sentences)) issues.push("animals");
  if (positiveMisconception(t, /mitochond(?:ria|rion)?.{0,30}(make|create|produce|generate|manufacture|source of).{0,20}energy/) || positiveMisconception(t, /plants?.{0,40}(get|obtain|take|receive).{0,25}(food|glucose|sugar).{0,25}(soil)|soil.{0,30}(suppl(?:y|ies)|provide|give).{0,20}(food|glucose|sugar).{0,20}plants?/)) issues.push("misconception");
  if (l.length < 45 || !/(many|multiple|complex|simplif)/.test(l) || !/(step|reaction|scale|model|overview)/.test(l)) issues.push("limitation");
  if (value.workedExampleSeen) issues.push("worked-example");
  const messages: Record<string, string> = { photosynthesis: "Trace photosynthesis through chloroplasts: matter inputs, matter outputs and light-to-chemical energy transfer.", respiration: "Trace respiration through mitochondria and describe energy transfer from food molecules for cell activities.", "plants-both": "State clearly that plants carry out both photosynthesis and cellular respiration.", animals: "State that animals respire but do not photosynthesise.", misconception: "Correct, rather than repeat, the ideas that mitochondria make energy or plants obtain food from soil.", limitation: "State that this is a simplified overview of many biochemical steps and is not physically to scale.", "worked-example": "Reset after viewing the practice-only example before saving independent evidence." };
  return issues.length ? { ok: false, valid, issues: [...new Set(issues)], messages: [...new Set(issues)].map((x) => messages[x]!) } : pass();
}

export function createProcessMapResponse(mapping: ProcessMapResponse["mapping"]): ProcessMapResponse { const r = { activityVersion: CELL_PROCESSES_ACTIVITY_VERSION, provenanceSha256: CELL_PROCESSES_PROVENANCE_SHA256, mapping }; if (!assessProcessMap(r).ok) throw new Error("A complete correct process map is required."); return r; }
export function createProcessCorrectionResponse(draft: Omit<ProcessCorrectionResponse, keyof Base>): ProcessCorrectionResponse { const r = { activityVersion: CELL_PROCESSES_ACTIVITY_VERSION, provenanceSha256: CELL_PROCESSES_PROVENANCE_SHA256, ...draft }; if (!assessProcessCorrection(r).ok) throw new Error("A valid independent process correction is required."); return r; }
export function isProcessMapResponse(v: unknown): v is ProcessMapResponse { return plain(v) && exact(v, ["activityVersion", "provenanceSha256", "mapping"]) && v.activityVersion === CELL_PROCESSES_ACTIVITY_VERSION && v.provenanceSha256 === CELL_PROCESSES_PROVENANCE_SHA256 && assessProcessMap(v).ok; }
export function isProcessCorrectionResponse(v: unknown): v is ProcessCorrectionResponse { return plain(v) && exact(v, ["activityVersion", "provenanceSha256", "explanation", "limitation", "supportUsed", "workedExampleSeen"]) && v.activityVersion === CELL_PROCESSES_ACTIVITY_VERSION && v.provenanceSha256 === CELL_PROCESSES_PROVENANCE_SHA256 && assessProcessCorrection(v).ok; }
export function cellProcessesFingerprint(v: ProcessMapResponse | ProcessCorrectionResponse) { return JSON.stringify(v); }
function positiveMisconception(text: string, pattern: RegExp): boolean { return text.split(/[.!?;,]|\band\b/).some((clause) => pattern.test(clause) && !/(do not|does not|don.t|cannot|never|not true|incorrect|misconception|rather than|doesn.t)/.test(clause)); }
function directedPhotosynthesis(sentence: string): boolean { return /(?:(?:carbon dioxide|co2).{0,35}water|water.{0,35}(?:carbon dioxide|co2)).{0,60}(?:rearrang|convert|react|yield|into|produce|form|build|make|become).{0,45}(?:(?:glucose|sugar).{0,35}oxygen|oxygen.{0,35}(?:glucose|sugar))/.test(sentence); }
function directedRespiration(sentence: string): boolean { return /(?:(?:glucose|sugar).{0,35}oxygen|oxygen.{0,35}(?:glucose|sugar)).{0,60}(?:rearrang|convert|react|yield|into|produce|form|break|become).{0,45}(?:carbon dioxide.{0,35}water|water.{0,35}carbon dioxide)/.test(sentence); }
function processWindow(sentences: readonly string[], pattern: RegExp): string { const index = sentences.findIndex((sentence) => pattern.test(sentence)); return index < 0 ? "" : sentences.slice(index, index + 3).join(". "); }
function negatesDirection(text: string, input: RegExp, output: RegExp): boolean { return text.split(/[.!?]/).some((sentence) => input.test(sentence) && output.test(sentence) && /(?:not|never|cannot|can.t|fails? to|failed to).{0,25}(?:rearrang|convert|react|yield|produce|form|build|make|become|break)|(?:rearrang|convert|react|yield|produce|form|build|make|become|break).{0,25}(?:not|never|cannot|can.t|fails?|failed)/.test(sentence)); }
function statesPlantProcesses(sentences: readonly string[]): boolean { return sentences.some((sentence) => /plants?/.test(sentence) && /photosynth/.test(sentence) && /respir/.test(sentence) && !/(?:do not|does not|don.t|never|cannot).{0,35}respir/.test(sentence)) || sentences.some((sentence, index) => { const next = sentences[index + 1] ?? ""; return /plants?/.test(sentence) && /photosynth/.test(sentence) && /^(?:they|plants?\b)/.test(next) && /respir/.test(next) && !/(?:do not|does not|don.t|never|cannot).{0,35}respir/.test(next); }); }
function statesAnimalProcesses(sentences: readonly string[]): boolean { return sentences.some((sentence, index) => /animals?/.test(sentence) && /respir/.test(sentence) && !/(?:do not|does not|don.t|never|cannot).{0,35}respir/.test(sentence) && (/(?:do not|does not|don.t|never|cannot).{0,35}photosynth/.test(sentence) || /(?:do not|does not|don.t|never|cannot).{0,35}photosynth/.test(sentences[index + 1] ?? ""))); }
function plain(v: unknown): v is Record<string, unknown> { return typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype; }
function exact(v: Record<string, unknown>, keys: readonly string[]) { const a = Object.keys(v).sort(), b = [...keys].sort(); return a.length === b.length && a.every((x, i) => x === b[i]); }
function pass(): ProcessAssessment { return { ok: true, valid: true, issues: [], messages: [] }; }
function fail(message: string): ProcessAssessment { return { ok: false, valid: false, issues: ["structure"], messages: [message] }; }
