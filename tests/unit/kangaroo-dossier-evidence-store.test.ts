import { describe, expect, it } from "vitest";
import {
  DOSSIER_EVIDENCE_KEY,
  createDossierEvidenceEnvelope,
  exportDossierEvidence,
  parseDossierEvidenceImport,
  readDossierEvidence,
} from "@/src/science/dossier/kangaroo-dossier-evidence-store";

function memoryStore(initial: Record<string, string> = {}): Storage {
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
      values.set(key, value);
    },
  };
}

describe("kangaroo dossier evidence metadata", () => {
  it("rejects malformed application-version and timestamp metadata on import", () => {
    const envelope = JSON.parse(exportDossierEvidence([]));
    envelope.applicationVersion = 42;
    expect(() => parseDossierEvidenceImport(JSON.stringify(envelope))).toThrow(
      /schema and version/i,
    );
    envelope.applicationVersion = "test";
    envelope.updatedAt = "18 July 2026";
    expect(() => parseDossierEvidenceImport(JSON.stringify(envelope))).toThrow(
      /schema and version/i,
    );
  });

  it("ignores malformed saved-envelope metadata", () => {
    const envelope = createDossierEvidenceEnvelope(
      [],
      new Date("2026-07-18T00:00:00.000Z"),
    );
    const malformed = JSON.stringify({ ...envelope, updatedAt: "2026-07-18" });
    expect(
      readDossierEvidence(
        memoryStore({ [DOSSIER_EVIDENCE_KEY]: malformed }),
        memoryStore(),
      ),
    ).toMatchObject({
      records: [],
      tier: "memory",
      warning: expect.stringMatching(/invalid saved content/i),
    });
  });
});
