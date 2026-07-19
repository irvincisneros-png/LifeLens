import { describe, expect, it } from "vitest";
import { loadProgressBundle, writeProgressBundle } from "@/src/components/ProgressWorkspace";
import { PROGRESS_SESSION_AUTHORITY_KEY } from "@/src/progress/storage-authority";
import { CLASSIFICATION_EVIDENCE_KEY, createClassificationEvidenceRecord, readClassificationEvidence } from "@/src/science/classification/evidence-store";
import { TAXA, createTaxonomyEvidenceResponse } from "@/src/science/classification/taxonomy-engine";
import { LIVING_CASES, createCaseSortEvidenceResponse, createCerEvidenceResponse } from "@/src/science/living/evidence-engine";
import { LIVING_EVIDENCE_KEY, createLivingEvidenceRecord, readLivingEvidence } from "@/src/science/living/evidence-store";
import { emptyProgressBundle, type ProgressBundle } from "@/src/progress/evidence";
import { createCellsEvidenceRecord, readCellsEvidence } from "@/src/science/cells/evidence-store";
import { CELL_SCALE_IDS, createScaleOrderResponse } from "@/src/science/cells/theory-scale-engine";

class FaultStorage {
  readonly values = new Map<string, string>();
  failSetOnceKey: string | null = null;
  failRemoveOnceKey: string | null = null;
  failEverySetAfterRemoveFailure = false;
  private removeFailed = false;
  readonly api = {
    getItem: (key: string) => this.values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (this.failSetOnceKey === key) { this.failSetOnceKey = null; throw new Error("set fault"); }
      if (this.failEverySetAfterRemoveFailure && this.removeFailed) throw new Error("restore fault");
      this.values.set(key, value);
    },
    removeItem: (key: string) => {
      if (this.failRemoveOnceKey === key) { this.failRemoveOnceKey = null; this.removeFailed = true; throw new Error("remove fault"); }
      this.values.delete(key);
    },
  } as Storage;
}

function taxonomyRecord() {
  const taxon = TAXA[0]!;
  return createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", createTaxonomyEvidenceResponse(taxon.id, taxon.rankPath, taxon.acceptedScientificName, []), new Date("2026-07-17T08:00:00.000Z"));
}
function sortRecord() { return createLivingEvidenceRecord("case-sort", createCaseSortEvidenceResponse(LIVING_CASES.map((item) => ({ caseId: item.id, classification: item.classification }))), new Date("2026-07-17T08:01:00.000Z")); }
function cerRecord() { return createLivingEvidenceRecord("cer", createCerEvidenceResponse({ caseId: "live-coral-colony", classification: "living", claim: "This qualified live coral colony is living.", evidenceIds: ["coral-polyps", "coral-waste"], reasoning: "The living polyps are organised as animal cells, and waste removal shows coordinated life processes; therefore the observations together support the claim.", limitation: "One characteristic alone is not enough to decide whether something is living.", supportUsed: "none", workedExampleSeen: false }), new Date("2026-07-17T08:02:00.000Z")); }
function cellRecord() { return createCellsEvidenceRecord("scale-order", createScaleOrderResponse(CELL_SCALE_IDS), new Date("2026-07-17T08:03:00.000Z")); }

describe("atomic four-family progress storage", () => {
  it("uses one session-authoritative set after a fully rolled-back persistent mid-write failure", async () => {
    const local = new FaultStorage(); const session = new FaultStorage();
    const oldBundle: ProgressBundle = { microscope: [], classification: [taxonomyRecord()], living: [cerRecord()], cells: [cellRecord()] };
    expect(writeProgressBundle(oldBundle, false, { local: local.api, session: session.api }).tier).toBe("persistent");
    const nextBundle: ProgressBundle = { microscope: [], classification: [], living: [sortRecord()], cells: [] };
    local.failSetOnceKey = CLASSIFICATION_EVIDENCE_KEY;
    const changed = writeProgressBundle(nextBundle, false, { local: local.api, session: session.api });
    expect(changed).toMatchObject({ ok: true, tier: "session" });
    expect(session.values.get(PROGRESS_SESSION_AUTHORITY_KEY)).toBe("true");
    const reloaded = await loadProgressBundle({ local: local.api, session: session.api });
    expect(reloaded.bundle.classification).toEqual([]);
    expect(reloaded.bundle.living).toEqual(nextBundle.living);
    // Every route uses these same store readers, so purpose/taxonomy and living
    // workspaces cannot prefer the old valid local envelopes.
    expect(readClassificationEvidence(local.api, session.api).records).toEqual([]);
    expect(readLivingEvidence(local.api, session.api).records).toEqual(nextBundle.living);
    expect(readCellsEvidence(local.api, session.api).records).toEqual([]);
  });

  it("does not attempt a session fallback or claim unchanged state after rollback fails", () => {
    const local = new FaultStorage(); const session = new FaultStorage();
    expect(writeProgressBundle(emptyProgressBundle(), false, { local: local.api, session: session.api }).tier).toBe("persistent");
    local.failRemoveOnceKey = LIVING_EVIDENCE_KEY;
    local.failEverySetAfterRemoveFailure = true;
    const result = writeProgressBundle(emptyProgressBundle(), true, { local: local.api, session: session.api });
    expect(result).toMatchObject({ ok: false, tier: "memory" });
    expect(result.warning).toMatch(/could not be fully restored/i);
    expect(result.message).toMatch(/reload and export/i);
    expect(session.values.has(PROGRESS_SESSION_AUTHORITY_KEY)).toBe(false);
  });

  it("treats explicit null overrides as unavailable instead of falling through to window storage", () => {
    expect(writeProgressBundle(emptyProgressBundle(), false, { local: null, session: null })).toMatchObject({ ok: true, tier: "memory" });
  });
});
