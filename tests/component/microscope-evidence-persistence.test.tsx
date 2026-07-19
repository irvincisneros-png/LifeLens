import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createEvidenceRecord, MICROSCOPE_EVIDENCE_KEY } from "@/src/investigations/microscope-evidence";
import { useMicroscopeEvidence } from "@/src/investigations/useMicroscopeEvidence";

const sessionKey = "lifelens:v1:microscope-evidence:session";
const markerKey = "lifelens:v1:microscope-evidence:session-fallback";

function validObservation(id = "mic-hook-observation") {
  return {
    ...createEvidenceRecord({
      outcome: "3.2.5",
      kind: "observation",
      slideId: "mic-onion-epidermis",
      sourceAssetIds: ["mic-onion-epidermis"],
      response: { text: "Repeated adjoining cell boundaries are visible in the reviewed source image." },
    }),
    id,
  };
}

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("useMicroscopeEvidence storage boundary", () => {
  it("keeps valid neighbours when stored data is corrupt and tells the learner", async () => {
    window.localStorage.setItem(MICROSCOPE_EVIDENCE_KEY, JSON.stringify([validObservation(), { broken: true }]));
    const { result } = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current.records).toHaveLength(1);
    expect(result.current.warning).toMatch(/invalid saved evidence/i);
  });

  it("rejects a forged successful record before it can update local progress", async () => {
    const { result } = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(result.current.loaded).toBe(true));
    const forged = {
      ...validObservation(),
      response: { text: "" },
      validator: { valid: true, feedback: [] },
    };
    act(() => expect(result.current.save(forged)).toBe(false));
    expect(result.current.records).toHaveLength(0);
    expect(result.current.warning).toMatch(/not saved/i);
  });

  it("falls back to session storage after quota failure and keeps session data newer than stale local data on reload", async () => {
    window.localStorage.setItem(MICROSCOPE_EVIDENCE_KEY, JSON.stringify([validObservation("mic-stale-local")]));
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function setItem(this: Storage, key: string, value: string) {
      if (this === window.localStorage && key === MICROSCOPE_EVIDENCE_KEY) throw new DOMException("quota", "QuotaExceededError");
      return original.call(this, key, value);
    });

    const first = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(first.result.current.loaded).toBe(true));
    act(() => expect(first.result.current.save(validObservation("mic-session-new"))).toBe(true));
    expect(first.result.current.storageMode).toBe("session");
    expect(first.result.current.warning).toMatch(/session only/i);
    expect(window.sessionStorage.getItem(markerKey)).toBe("true");
    expect(window.sessionStorage.getItem(sessionKey)).toContain("mic-session-new");

    first.unmount();
    const second = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(second.result.current.loaded).toBe(true));
    expect(second.result.current.storageMode).toBe("session");
    // The fallback carries the prior record plus the new record in session and
    // removes the old local copy when possible, preventing later resurrection.
    expect(second.result.current.records.map((record) => record.id)).toEqual(expect.arrayContaining(["mic-stale-local", "mic-session-new"]));
    expect(window.localStorage.getItem(MICROSCOPE_EVIDENCE_KEY)).toBeNull();
    act(() => expect(second.result.current.reset("evidence", true)).toMatchObject({ ok: true, changed: true }));
    second.unmount();
    const afterReset = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(afterReset.result.current.loaded).toBe(true));
    expect(afterReset.result.current.storageMode).toBe("session");
    expect(afterReset.result.current.records).toHaveLength(0);
  });

  it("keeps view/activity reset distinct and demands confirmation before deleting evidence", async () => {
    const { result } = renderHook(() => useMicroscopeEvidence());
    await waitFor(() => expect(result.current.loaded).toBe(true));
    act(() => expect(result.current.save(validObservation())).toBe(true));
    act(() => expect(result.current.reset("view")).toMatchObject({ ok: true, changed: false, deletesEvidence: false }));
    expect(result.current.records).toHaveLength(1);
    act(() => expect(result.current.reset("activity")).toMatchObject({ ok: true, changed: false, deletesEvidence: false }));
    expect(result.current.records).toHaveLength(1);
    act(() => expect(result.current.reset("evidence")).toMatchObject({ ok: false, requiresConfirmation: true }));
    expect(result.current.records).toHaveLength(1);
    act(() => expect(result.current.reset("evidence", true)).toMatchObject({ ok: true, changed: true }));
    expect(result.current.records).toHaveLength(0);
  });
});
