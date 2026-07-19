import { describe, expect, it } from "vitest";
import {
  PREPARED_SLIDES_EVIDENCE_KEY,
  PREPARED_SLIDES_SESSION_AUTHORITY_KEY,
  createPreparedSlidesEnvelope,
  exportPreparedSlidesEvidence,
  parsePreparedSlidesEvidenceImport,
  readPreparedSlidesEvidence,
  resetPreparedSlidesEvidence,
} from "@/src/science/cells/prepared-slides-evidence-store";
import { PROGRESS_SESSION_AUTHORITY_KEY } from "@/src/progress/storage-authority";

function memoryStore(
  initial: Record<string, string> = {},
  failSet = false,
): Storage {
  const values = new Map(Object.entries(initial));
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => {
      values.delete(key);
    },
    setItem: (key, value) => {
      if (failSet) throw new Error("forced");
      values.set(key, value);
    },
  };
}

describe("prepared-slide evidence persistence", () => {
  it("keeps a newer session reset authoritative when persistent writing fails", () => {
    const oldEnvelope = JSON.stringify(
      createPreparedSlidesEnvelope([], new Date("2026-07-18T00:00:00.000Z")),
    );
    const persistent = memoryStore(
      { [PREPARED_SLIDES_EVIDENCE_KEY]: oldEnvelope },
      true,
    );
    const session = memoryStore();
    expect(
      resetPreparedSlidesEvidence(
        persistent,
        session,
        new Date("2026-07-18T00:01:00.000Z"),
      ),
    ).toMatchObject({ ok: true, tier: "session" });
    expect(session.getItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY)).toBe("true");
    expect(
      readPreparedSlidesEvidence(
        persistent,
        session,
        false,
        new Date("2026-07-18T00:02:00.000Z"),
      ),
    ).toMatchObject({ tier: "session", records: [] });
  });

  it("rejects malformed envelope metadata", () => {
    const value = JSON.parse(exportPreparedSlidesEvidence([]));
    value.applicationVersion = 42;
    expect(() =>
      parsePreparedSlidesEvidenceImport(JSON.stringify(value)),
    ).toThrow(/malformed/i);
    value.applicationVersion = "test";
    value.updatedAt = "not-a-date";
    expect(() =>
      parsePreparedSlidesEvidenceImport(JSON.stringify(value)),
    ).toThrow(/malformed/i);
  });

  it("honours the global progress session-authority marker", () => {
    const localEnvelope = JSON.stringify(
      createPreparedSlidesEnvelope([], new Date("2026-07-18T00:00:00.000Z")),
    );
    const sessionEnvelope = JSON.stringify(
      createPreparedSlidesEnvelope([], new Date("2026-07-18T00:01:00.000Z")),
    );
    const persistent = memoryStore({
      [PREPARED_SLIDES_EVIDENCE_KEY]: localEnvelope,
    });
    const session = memoryStore({
      "lifelens:v1:prepared-slides-evidence:session": sessionEnvelope,
      [PROGRESS_SESSION_AUTHORITY_KEY]: "true",
    });
    expect(
      readPreparedSlidesEvidence(
        persistent,
        session,
        false,
        new Date("2026-07-18T00:02:00.000Z"),
      ),
    ).toMatchObject({ tier: "session", records: [] });
    expect(
      resetPreparedSlidesEvidence(
        persistent,
        session,
        new Date("2026-07-18T00:03:00.000Z"),
      ),
    ).toMatchObject({ tier: "session" });
    expect(persistent.getItem(PREPARED_SLIDES_EVIDENCE_KEY)).toBe(
      localEnvelope,
    );
  });
});
