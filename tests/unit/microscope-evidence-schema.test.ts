import { describe, expect, it } from "vitest";
import { createEvidenceRecord, exportMicroscopeEvidence } from "@/src/investigations/microscope-evidence";
import {
  MAX_EVIDENCE_RECORDS,
  MAX_MICROSCOPE_EVIDENCE_BYTES,
  MicroscopeEvidenceValidationError,
  evidenceResetPolicy,
  parseMicroscopeEvidenceImport,
  parseStoredMicroscopeEvidence,
  validateMicroscopeEvidenceRecord,
} from "@/src/investigations/microscope-evidence-schema";

function validObservation(id = "mic-schema-observation") {
  const record = createEvidenceRecord({
    outcome: "3.2.5",
    kind: "observation",
    slideId: "mic-onion-epidermis",
    sourceAssetIds: ["mic-onion-epidermis"],
    response: { text: "Repeated adjoining cell boundaries are visible in the reviewed source image." },
  });
  return { ...record, id };
}

describe("microscope evidence persistence schema", () => {
  it("loads valid records while isolating a forged or malformed neighbour", () => {
    const valid = validObservation();
    const forged = {
      ...valid,
      id: "mic-forged",
      validator: { valid: true, feedback: [] },
      response: { text: "" },
    };
    const loaded = parseStoredMicroscopeEvidence([valid, forged, { broken: true }]);
    expect(loaded.records).toHaveLength(1);
    expect(loaded.records[0]?.id).toBe(valid.id);
    expect(loaded.rejected.length).toBeGreaterThanOrEqual(2);
  });

  it("requires the exact released record semantics, reviewed sources and canonical validator", () => {
    const record = validObservation();
    expect(validateMicroscopeEvidenceRecord(record).ok).toBe(true);
    expect(validateMicroscopeEvidenceRecord({ ...record, outcome: "3.2.7" }).ok).toBe(false);
    expect(validateMicroscopeEvidenceRecord({ ...record, slideId: "invented-slide" }).ok).toBe(false);
    expect(validateMicroscopeEvidenceRecord({ ...record, sourceAssetIds: ["invented-source"] }).ok).toBe(false);
    expect(validateMicroscopeEvidenceRecord({ ...record, createdAt: "2026-01-01" }).ok).toBe(false);
    expect(validateMicroscopeEvidenceRecord({ ...record, helpUsed: ["worked", "hint"] }).ok).toBe(false);
  });

  it("imports only bounded anonymous exports and never partially accepts invalid records", () => {
    const valid = validObservation();
    const exported = exportMicroscopeEvidence([valid]);
    expect(parseMicroscopeEvidenceImport(exported)).toEqual([valid]);

    const nonAnonymous = JSON.stringify({ ...JSON.parse(exported), anonymous: false });
    expect(() => parseMicroscopeEvidenceImport(nonAnonymous)).toThrow(MicroscopeEvidenceValidationError);

    const malformed = JSON.stringify({ ...JSON.parse(exported), records: [valid, { id: "bad" }] });
    expect(() => parseMicroscopeEvidenceImport(malformed)).toThrow(/invalid records/i);

    const tooMany = exportMicroscopeEvidence(Array.from({ length: MAX_EVIDENCE_RECORDS + 1 }, (_, index) => validObservation(`mic-many-${index}`)));
    expect(() => parseMicroscopeEvidenceImport(tooMany)).toThrow(/200 records/i);

    const tooLarge = " ".repeat(MAX_MICROSCOPE_EVIDENCE_BYTES + 1);
    expect(() => parseMicroscopeEvidenceImport(tooLarge)).toThrow(/2 MB/i);
  });

  it("rejects deep and excessive response data without throwing from record validation", () => {
    const nested: Record<string, unknown> = { text: "A valid looking observation." };
    let cursor = nested;
    for (let index = 0; index < 22; index += 1) {
      const next: Record<string, unknown> = {};
      cursor.next = next;
      cursor = next;
    }
    const result = validateMicroscopeEvidenceRecord({ ...validObservation(), response: nested });
    expect(result.ok).toBe(false);
  });

  it("makes reset scope explicit so view and activity resets cannot erase submitted evidence", () => {
    expect(evidenceResetPolicy("view")).toMatchObject({ requiresConfirmation: false, deletesEvidence: false });
    expect(evidenceResetPolicy("activity")).toMatchObject({ requiresConfirmation: false, deletesEvidence: false });
    expect(evidenceResetPolicy("evidence")).toMatchObject({ requiresConfirmation: true, deletesEvidence: true });
  });
});
