import provenance from "@/src/data/cell-theory-provenance.json" with { type: "json" };
import { hasCompleteTextAttempt } from "@/src/assessment/attempt-validity";

export const CELL_THEORY_OUTCOME = "3.2.1" as const;
export const CELL_THEORY_ACTIVITY_VERSION = "cell-theory-scale-v1" as const;
export const CELL_THEORY_PROVENANCE_SHA256 = "cf566608c5a33851e75a72a18418b8bf955193beace15cc0a2a81cd2a0a9131a" as const;
export const CELL_SCALE_IDS = ["organism", "tissue", "cell", "mitochondrion"] as const;
export const CELL_THEORY_STATEMENTS = provenance.statements as readonly Readonly<{ id: "organisms-made-of-cells" | "cell-basic-unit" | "cells-from-cells"; text: string }>[];
export const CELL_THEORY_SOURCES = provenance.sources as readonly Readonly<{ id: string; publisher: string; title: string; url: string; checkedAt: string; locator: string }>[];
export const CELL_THEORY_REVIEW = { checkedAt: provenance.checkedAt, reviewStatus: provenance.reviewStatus as "pending", reviewedAt: provenance.reviewedAt as null, scopeNote: provenance.scopeNote } as const;

export type ScaleOrderResponse = Readonly<{ activityVersion: typeof CELL_THEORY_ACTIVITY_VERSION; provenanceSha256: typeof CELL_THEORY_PROVENANCE_SHA256; order: readonly (typeof CELL_SCALE_IDS)[number][] }>;
export type TheoryExplanationResponse = Readonly<{ activityVersion: typeof CELL_THEORY_ACTIVITY_VERSION; provenanceSha256: typeof CELL_THEORY_PROVENANCE_SHA256; statements: Readonly<Record<(typeof CELL_THEORY_STATEMENTS)[number]["id"], string>>; limitation: string; supportUsed: "none" | "prompt" | "hint"; workedExampleSeen: boolean }>;
export type TheoryAssessment = Readonly<{ ok: boolean; valid: boolean; issues: readonly string[]; messages: readonly string[] }>;

export function assessScaleOrder(value: unknown): TheoryAssessment {
  if (!object(value) || !exact(value, ["order"]) && !exact(value, ["activityVersion", "provenanceSha256", "order"]) || !array(value.order) || value.order.length !== CELL_SCALE_IDS.length || value.order.some((item) => typeof item !== "string")) return fail("Use all four declared scale cards once.");
  if (value.order.join("|") !== CELL_SCALE_IDS.join("|")) return fail("Order the model from organism → tissue → cell → mitochondrion. A tissue contains cells; a mitochondrion is a structure within a cell, not a cell.");
  return { ok: true, valid: true, issues: [], messages: [] };
}

export function assessTheoryExplanation(value: unknown): TheoryAssessment {
  if (!object(value) || (!exact(value, ["statements", "limitation", "supportUsed", "workedExampleSeen"]) && !exact(value, ["activityVersion", "provenanceSha256", "statements", "limitation", "supportUsed", "workedExampleSeen"])) || !object(value.statements) || !exact(value.statements, CELL_THEORY_STATEMENTS.map((item) => item.id)) || typeof value.limitation !== "string" || !["none", "prompt", "hint"].includes(String(value.supportUsed)) || typeof value.workedExampleSeen !== "boolean") return fail("Use the three declared statement fields and the limitation field only.");
  const issues: string[] = [];
  const statements = value.statements as Record<string, unknown>;
  const valid = hasCompleteTextAttempt([...CELL_THEORY_STATEMENTS.map((statement) => statements[statement.id]), value.limitation]);
  for (const statement of CELL_THEORY_STATEMENTS) {
    const answer = statements[statement.id];
    if (typeof answer !== "string" || !meaningful(answer, 28) || unsafe(answer)) issues.push(statement.id);
  }
  const one = String(statements["organisms-made-of-cells"] ?? "").toLowerCase();
  const two = String(statements["cell-basic-unit"] ?? "").toLowerCase();
  const three = String(statements["cells-from-cells"] ?? "").toLowerCase();
  if (!/(living|organism).{0,45}(cell|cells)|(cell|cells).{0,45}(living|organism)/.test(one) || /all.{0,40}one cell|every.{0,40}one cell/.test(one)) issues.push("organisms-made-of-cells-meaning");
  if (!/(structure|function).{0,65}(cell|cells)|(cell|cells).{0,65}(structure|function)/.test(two) || /organelle.{0,25}(basic|unit)|tissue.{0,25}(basic|unit)/.test(two)) issues.push("cell-basic-unit-meaning");
  const cellsFromCells = /(?:new )?cells?.{0,35}(?:come|arise|form|result).{0,35}(?:pre-existing|existing cells?|cell division|cells? divid)|(?:pre-existing|existing cells?|cell division|cells? divid).{0,45}(?:divide|produce|form|result|make).{0,25}(?:new )?cells?/.test(three);
  const deniesCellContinuity = /(?:new )?cells?.{0,25}(?:nothing to do with|unrelated to|no connection (?:to|with)|do not (?:come|arise|form)|does not (?:come|arise|form)).{0,25}(?:pre-existing|existing cells?|cell division|cells? divid)|(?:pre-existing|existing cells?|cell division|cells? divid).{0,20}(?:is unrelated|has nothing to do|does not (?:divide|produce|form|make)|do not (?:divide|produce|form|make))/.test(three);
  const falseOrigin = /cells? (?:appear|arise|form) spontaneously|cells? (?:come|arise|form) from nothing|non-living material (?:makes|forms|creates)/.test(three);
  if (!cellsFromCells || deniesCellContinuity || falseOrigin) issues.push("cells-from-cells-meaning");
  const limitation = value.limitation.toLowerCase();
  const validLimit = /(?:not|isn.t|cannot|doesn.t).{0,30}(?:exact|perfect|measurement|to scale)|(?:vary|different|range|simplif|not every|order.of.magnitude)/.test(limitation);
  const falsePrecision = /(?:is|gives|provides|shows).{0,25}(?:exact|perfect|fully accurate|precise measurement)/.test(limitation) && !/(?:not|isn.t|cannot|doesn.t).{0,30}(?:exact|perfect|fully accurate|precise)/.test(limitation);
  if (!meaningful(value.limitation, 24) || !validLimit || falsePrecision) issues.push("limitation");
  if (value.workedExampleSeen) issues.push("worked-example");
  return issues.length ? { ok: false, valid, issues: [...new Set(issues)], messages: [...new Set(issues)].map(message) } : { ok: true, valid: true, issues: [], messages: [] };
}

export function createScaleOrderResponse(order: readonly (typeof CELL_SCALE_IDS)[number][]): ScaleOrderResponse { const response = { activityVersion: CELL_THEORY_ACTIVITY_VERSION, provenanceSha256: CELL_THEORY_PROVENANCE_SHA256, order } as const; if (!assessScaleOrder(response).ok) throw new Error("A complete, correct scale order is required."); return response; }
export function createTheoryExplanationResponse(draft: Omit<TheoryExplanationResponse, "activityVersion" | "provenanceSha256">): TheoryExplanationResponse { const response = { activityVersion: CELL_THEORY_ACTIVITY_VERSION, provenanceSha256: CELL_THEORY_PROVENANCE_SHA256, ...draft } as const; if (!assessTheoryExplanation(response).ok) throw new Error("Three independent cell-theory explanations and a model limitation are required."); return response; }
export function isScaleOrderResponse(value: unknown): value is ScaleOrderResponse { try { return object(value) && exact(value, ["activityVersion", "provenanceSha256", "order"]) && value.activityVersion === CELL_THEORY_ACTIVITY_VERSION && value.provenanceSha256 === CELL_THEORY_PROVENANCE_SHA256 && assessScaleOrder(value).ok; } catch { return false; } }
export function isTheoryExplanationResponse(value: unknown): value is TheoryExplanationResponse { try { return object(value) && exact(value, ["activityVersion", "provenanceSha256", "statements", "limitation", "supportUsed", "workedExampleSeen"]) && value.activityVersion === CELL_THEORY_ACTIVITY_VERSION && value.provenanceSha256 === CELL_THEORY_PROVENANCE_SHA256 && assessTheoryExplanation(value).ok; } catch { return false; } }
export function cellTheoryFingerprint(value: ScaleOrderResponse | TheoryExplanationResponse): string { return JSON.stringify(value); }
function fail(messageText: string): TheoryAssessment { return { ok: false, valid: false, issues: ["structure"], messages: [messageText] }; }
function message(issue: string): string { return ({ "organisms-made-of-cells": "Explain the first statement in your own scientific words.", "cell-basic-unit": "Explain why a cell is the basic unit of both structure and function.", "cells-from-cells": "Explain that cells arise through division from pre-existing cells.", "organisms-made-of-cells-meaning": "State that living things consist of one or more cells; do not say every organism is one cell.", "cell-basic-unit-meaning": "Connect cells to both structure and function. An organelle or tissue is not the basic unit here.", "cells-from-cells-meaning": "Use cell division or pre-existing cells; cells do not appear spontaneously.", limitation: "State a limitation of this simplified scale model, such as variable cell sizes or that it is not a measurement.", "worked-example": "A worked example was opened. Reset for a fresh independent explanation before saving." } as Record<string, string>)[issue] ?? "Revise this field using the declared evidence."; }
function meaningful(value: unknown, minimum: number): value is string { return typeof value === "string" && value.trim().length >= minimum && new Set(value.toLowerCase().match(/[a-z]{3,}/g) ?? []).size >= 5; }
function unsafe(value: string): boolean { return /<[^>]*>|\*\*|\[.*\]\(/.test(value) || /because (?:it )?needed to/i.test(value); }
function object(value: unknown): value is Record<string, unknown> { try { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; } catch { return false; } }
function array(value: unknown): value is unknown[] { try { return Array.isArray(value) && Object.getPrototypeOf(value) === Array.prototype; } catch { return false; } }
function exact(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
