import { describe, expect, it } from "vitest";
import { PROGRESS_SESSION_AUTHORITY_KEY } from "@/src/progress/storage-authority";
import { LIVING_CASES, createCaseSortEvidenceResponse, createCerEvidenceResponse, type CerDraft } from "@/src/science/living/evidence-engine";
import {
  LIVING_EVIDENCE_KEY,
  LIVING_EVIDENCE_SESSION_KEY,
  appendLivingEvidence,
  createLivingEvidenceEnvelope,
  createLivingEvidenceRecord,
  exportLivingEvidence,
  isValidLivingEvidenceRecord,
  parseLivingEvidenceImport,
  readLivingEvidence,
  replaceLivingEvidence,
} from "@/src/science/living/evidence-store";

function storage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  let failGet = false; let failSet = false; let failRemove = false;
  return {
    api: {
      getItem(key: string) { if (failGet) throw new Error("get"); return values.get(key) ?? null; },
      setItem(key: string, value: string) { if (failSet) throw new Error("set"); values.set(key, value); },
      removeItem(key: string) { if (failRemove) throw new Error("remove"); values.delete(key); },
    } as Storage,
    values,
    failures(next: { get?: boolean; set?: boolean; remove?: boolean }) { failGet = Boolean(next.get); failSet = Boolean(next.set); failRemove = Boolean(next.remove); },
  };
}
const sortResponse = () => createCaseSortEvidenceResponse(LIVING_CASES.map((item) => ({ caseId: item.id, classification: item.classification })));
const cerDraft = (): CerDraft => ({
  caseId: "live-coral-colony", classification: "living", claim: "This qualified live coral colony is living.", evidenceIds: ["coral-polyps", "coral-waste"],
  reasoning: "The living polyps are organised as animal cells, and waste removal shows coordinated life processes; therefore the observations together support the claim.",
  limitation: "One characteristic alone is not enough to decide whether something is living.",
  supportUsed: "none", workedExampleSeen: false,
});

describe("separate living-evidence v1 store", () => {
  it("strictly validates, exports and imports only current semantic responses", () => {
    const sort = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T10:00:00.000Z"));
    const cer = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:01:00.000Z"));
    expect(isValidLivingEvidenceRecord(sort)).toBe(true);
    expect(isValidLivingEvidenceRecord(cer)).toBe(true);
    const exported = exportLivingEvidence([sort, cer], new Date("2026-07-17T10:02:00.000Z"));
    expect(JSON.parse(exported)).toMatchObject({ schema: "lifelens.living-evidence", version: 1, records: expect.any(Array) });
    expect(parseLivingEvidenceImport(exported)).toEqual([sort, cer]);
    expect(() => parseLivingEvidenceImport(JSON.stringify({ ...JSON.parse(exported), version: 2 }))).toThrow(/schema and version/);
    expect(isValidLivingEvidenceRecord({ ...sort, response: { ...sort.response, provenanceSha256: "old" } })).toBe(false);
    expect(isValidLivingEvidenceRecord({ ...cer, passed: true })).toBe(false);
  });

  it("keeps one current case-sort and canonical-deduplicates CER responses", () => {
    const local = storage(); const session = storage();
    const first = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T10:00:00.000Z"));
    const firstSave = appendLivingEvidence([], first, local.api, session.api);
    expect(firstSave.tier).toBe("persistent");
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(session.values.get(LIVING_EVIDENCE_SESSION_KEY));
    const replacement = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T10:01:00.000Z"));
    expect(appendLivingEvidence(firstSave.records, replacement, local.api, session.api).tier).toBe("duplicate");
    const cer = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:02:00.000Z"));
    const saved = appendLivingEvidence(firstSave.records, cer, local.api, session.api);
    expect(saved.records).toHaveLength(2);
    const duplicate = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:03:00.000Z"));
    expect(appendLivingEvidence(saved.records, duplicate, local.api, session.api).tier).toBe("duplicate");
  });

  it("writes the same envelope to every reachable store so stale session evidence cannot resurrect", () => {
    const stale = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T09:00:00.000Z"));
    const local = storage();
    const session = storage({ [LIVING_EVIDENCE_SESSION_KEY]: JSON.stringify(createLivingEvidenceEnvelope([stale])) });
    const cer = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:00:00.000Z"));
    const result = appendLivingEvidence([], cer, local.api, session.api);
    expect(result.tier).toBe("persistent");
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(session.values.get(LIVING_EVIDENCE_SESSION_KEY));
    local.failures({ get: true });
    expect(readLivingEvidence(local.api, session.api).records).toEqual([cer]);
  });

  it("honours a session-authoritative progress set without mutating stale persistent living evidence", () => {
    const stale = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T09:00:00.000Z"));
    const staleEnvelope = JSON.stringify(createLivingEvidenceEnvelope([stale]));
    const local = storage({ [LIVING_EVIDENCE_KEY]: staleEnvelope });
    const session = storage({ [PROGRESS_SESSION_AUTHORITY_KEY]: "true", [LIVING_EVIDENCE_SESSION_KEY]: JSON.stringify(createLivingEvidenceEnvelope([])) });
    const cer = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:00:00.000Z"));
    const appended = appendLivingEvidence([], cer, local.api, session.api);
    expect(appended).toMatchObject({ tier: "session", records: [cer] });
    expect(appended.warning).toMatch(/session-authoritative progress set/i);
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(staleEnvelope);
    expect(readLivingEvidence(local.api, session.api).records).toEqual([cer]);
    const replaced = replaceLivingEvidence([], local.api, session.api);
    expect(replaced.tier).toBe("session");
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(staleEnvelope);
    expect(readLivingEvidence(local.api, session.api).records).toEqual([]);
  });

  it("rolls back dual-store replacement and append when a reachable write fails", () => {
    const oldRecord = createLivingEvidenceRecord("case-sort", sortResponse(), new Date("2026-07-17T09:00:00.000Z"));
    const old = JSON.stringify(createLivingEvidenceEnvelope([oldRecord]));
    const local = storage({ [LIVING_EVIDENCE_KEY]: old }); const session = storage({ [LIVING_EVIDENCE_SESSION_KEY]: old });
    const cer = createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft()), new Date("2026-07-17T10:00:00.000Z"));
    session.failures({ set: true });
    const replaced = replaceLivingEvidence([cer], local.api, session.api);
    expect(replaced.tier).toBe("invalid");
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(old);
    expect(session.values.get(LIVING_EVIDENCE_SESSION_KEY)).toBe(old);
    const appended = appendLivingEvidence([oldRecord], cer, local.api, session.api);
    expect(appended.tier).toBe("memory");
    expect(local.values.get(LIVING_EVIDENCE_KEY)).toBe(old);
    expect(session.values.get(LIVING_EVIDENCE_SESSION_KEY)).toBe(old);
  });

  it("is total over proxy/accessor traps and repeated IDs", () => {
    const record = createLivingEvidenceRecord("case-sort", sortResponse());
    const trapped = new Proxy(record, { getPrototypeOf: () => { throw new Error("trap"); } });
    expect(() => isValidLivingEvidenceRecord(trapped)).not.toThrow();
    expect(isValidLivingEvidenceRecord(trapped)).toBe(false);
    expect(() => createLivingEvidenceEnvelope([record, record])).toThrow(/repeated/);
    const revoked = Proxy.revocable(record, {}); revoked.revoke();
    expect(() => isValidLivingEvidenceRecord(revoked.proxy)).not.toThrow();
    expect(isValidLivingEvidenceRecord(revoked.proxy)).toBe(false);
  });
});
