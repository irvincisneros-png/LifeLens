"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MAX_EVIDENCE_RECORDS,
  MICROSCOPE_EVIDENCE_KEY,
  exportMicroscopeEvidence,
  type MicroscopeEvidenceRecord,
} from "./microscope-evidence";
import {
  MAX_MICROSCOPE_EVIDENCE_BYTES,
  MicroscopeEvidenceValidationError,
  evidenceResetPolicy,
  parseMicroscopeEvidenceImport,
  parseStoredMicroscopeEvidence,
  validateMicroscopeEvidenceRecord,
} from "./microscope-evidence-schema";

export type MicroscopeEvidenceStorageMode = "persistent" | "session" | "memory";
export type MicroscopeEvidenceResetScope = "view" | "activity" | "evidence";

export type EvidenceImportResult = Readonly<{ ok: boolean; imported: number; message: string }>;
export type EvidenceResetResult = Readonly<{
  ok: boolean;
  changed: boolean;
  requiresConfirmation: boolean;
  deletesEvidence: boolean;
  message: string;
}>;

const SESSION_EVIDENCE_KEY = "lifelens:v1:microscope-evidence:session";
const SESSION_FALLBACK_MARKER_KEY = "lifelens:v1:microscope-evidence:session-fallback";

/**
 * Browser boundary for microscope evidence.  Evidence is validated before every
 * save/load/import, so a persisted success flag can never grant progress on its
 * own. Local-storage quota or private-mode failures retain the current session
 * in sessionStorage (or memory as a final fallback) with an explicit warning.
 */
export function useMicroscopeEvidence() {
  const [records, setRecords] = useState<readonly MicroscopeEvidenceRecord[]>([]);
  const recordsRef = useRef<readonly MicroscopeEvidenceRecord[]>([]);
  const storageModeRef = useRef<MicroscopeEvidenceStorageMode>("persistent");
  const [storageMode, setStorageMode] = useState<MicroscopeEvidenceStorageMode>("persistent");
  const [warning, setWarning] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const replaceRecords = useCallback((next: readonly MicroscopeEvidenceRecord[]) => {
    recordsRef.current = next;
    setRecords(next);
  }, []);

  const setMode = useCallback((next: MicroscopeEvidenceStorageMode) => {
    storageModeRef.current = next;
    setStorageMode(next);
  }, []);

  useEffect(() => {
    const load = (): void => {
      let raw: string | null = null;
      let sessionFallbackActive = false;
      try {
        sessionFallbackActive = window.sessionStorage.getItem(SESSION_FALLBACK_MARKER_KEY) === "true";
      } catch {
        // The local-storage branch below may still succeed. If it does not, memory is used.
      }
      try {
        if (!sessionFallbackActive) raw = window.localStorage.getItem(MICROSCOPE_EVIDENCE_KEY);
      } catch {
        setMode("session");
        setWarning("Persistent storage is unavailable. Microscope evidence will be kept for this browser session only.");
      }
      // A session marker wins over any readable local copy: it is written only
      // after a local write failed, so selecting local data here would resurrect
      // stale evidence on reload.
      if (raw === null) {
        try {
          const sessionRaw = window.sessionStorage.getItem(SESSION_EVIDENCE_KEY);
          if (sessionFallbackActive || sessionRaw !== null) {
            raw = sessionRaw;
            setMode("session");
            setWarning("Persistent storage is unavailable or full. Microscope evidence is available for this browser session only; export it before closing LifeLens.");
          }
        } catch {
          if (storageModeRef.current !== "persistent" || sessionFallbackActive) {
            setMode("memory");
            setWarning("Browser storage is unavailable. Microscope evidence will be kept only while this tab stays open.");
          }
        }
      }
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as unknown;
        const result = parseStoredMicroscopeEvidence(parsed);
        replaceRecords(result.records);
        const notices: string[] = [];
        if (result.rejected.length > 0) notices.push(`${result.rejected.length} invalid saved evidence record${result.rejected.length === 1 ? " was" : "s were"} ignored.`);
        if (result.truncated) notices.push(`Only the first ${MAX_EVIDENCE_RECORDS} saved evidence records were loaded.`);
        if (notices.length > 0) setWarning(notices.join(" "));
      } catch {
        replaceRecords([]);
        setWarning("Stored microscope evidence was damaged and was not loaded. New evidence can still be recorded in this session.");
      }
    };
    try {
      load();
    } finally {
      setLoaded(true);
    }
  }, [replaceRecords, setMode]);

  const persist = useCallback((next: readonly MicroscopeEvidenceRecord[]): boolean => {
    const serialised = JSON.stringify(next);
    if (new TextEncoder().encode(serialised).byteLength > MAX_MICROSCOPE_EVIDENCE_BYTES) {
      setWarning("Evidence was not saved because it would exceed the 2 MB safety limit. Export existing work before adding more.");
      return false;
    }

    if (storageModeRef.current === "persistent") {
      try {
        window.localStorage.setItem(MICROSCOPE_EVIDENCE_KEY, serialised);
        return true;
      } catch {
        setMode("session");
      }
    }
    if (storageModeRef.current === "session") {
      try {
        window.sessionStorage.setItem(SESSION_EVIDENCE_KEY, serialised);
        window.sessionStorage.setItem(SESSION_FALLBACK_MARKER_KEY, "true");
        // Quota errors usually still permit deletion. Removing an older local
        // copy prevents it being silently revived after this session ends.
        try {
          window.localStorage.removeItem(MICROSCOPE_EVIDENCE_KEY);
        } catch {
          // The session marker above remains the authoritative tie-breaker.
        }
        setWarning("Persistent storage is unavailable or full. Evidence is saved for this browser session only; export it before closing LifeLens.");
        return true;
      } catch {
        setMode("memory");
      }
    }
    setWarning("Browser storage is unavailable. Evidence is retained only while this tab stays open; export it before closing LifeLens.");
    return true;
  }, [setMode]);

  const saveMany = useCallback((candidates: readonly MicroscopeEvidenceRecord[]): boolean => {
    if (candidates.length === 0) {
      setWarning("No evidence records were provided to save.");
      return false;
    }
    const validated: MicroscopeEvidenceRecord[] = [];
    for (const candidate of candidates) {
      const result = validateMicroscopeEvidenceRecord(candidate);
      if (!result.ok) {
        setWarning(`Evidence was not saved: ${result.issues[0]?.message ?? "it does not meet the released validation rules."}`);
        return false;
      }
      validated.push(result.record);
    }
    const current = recordsRef.current;
    const ids = new Set(current.map((record) => record.id));
    if (validated.some((record) => ids.has(record.id)) || new Set(validated.map((record) => record.id)).size !== validated.length) {
      setWarning("Evidence was not saved because every submitted record needs a unique issued ID.");
      return false;
    }
    if (current.length + validated.length > MAX_EVIDENCE_RECORDS) {
      setWarning("The 200-record microscope evidence limit would be exceeded. Export before deleting records.");
      return false;
    }
    const next = [...current, ...validated];
    if (!persist(next)) return false;
    replaceRecords(next);
    return true;
  }, [persist, replaceRecords]);

  const save = useCallback((record: MicroscopeEvidenceRecord): boolean => saveMany([record]), [saveMany]);

  const importJson = useCallback((text: string): EvidenceImportResult => {
    try {
      const imported = parseMicroscopeEvidenceImport(text);
      if (!persist(imported)) {
        return { ok: false, imported: 0, message: "The import was not applied because the browser could not retain it safely." };
      }
      replaceRecords(imported);
      return { ok: true, imported: imported.length, message: `${imported.length} anonymous evidence record${imported.length === 1 ? " was" : "s were"} imported.` };
    } catch (error) {
      const message = error instanceof MicroscopeEvidenceValidationError
        ? error.message
        : "The evidence import could not be validated.";
      setWarning(message);
      return { ok: false, imported: 0, message };
    }
  }, [persist, replaceRecords]);

  const exportJson = useCallback((): boolean => {
    try {
      const blob = new Blob([exportMicroscopeEvidence(recordsRef.current)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "lifelens-microscope-evidence.json";
      anchor.click();
      URL.revokeObjectURL(url);
      return true;
    } catch {
      setWarning("The anonymous evidence download could not start. Your evidence remains available in this browser session.");
      return false;
    }
  }, []);

  const print = useCallback((): boolean => {
    try {
      window.print();
      return true;
    } catch {
      setWarning("Print did not open. Your evidence remains available as a copyable summary.");
      return false;
    }
  }, []);

  const reset = useCallback((scope: MicroscopeEvidenceResetScope, confirmed = false): EvidenceResetResult => {
    const policy = evidenceResetPolicy(scope);
    if (!policy.deletesEvidence) {
      return { ok: true, changed: false, requiresConfirmation: false, deletesEvidence: false, message: policy.message };
    }
    if (!confirmed) {
      return { ok: false, changed: false, requiresConfirmation: true, deletesEvidence: true, message: policy.message };
    }
    if (!persist([])) {
      return { ok: false, changed: false, requiresConfirmation: false, deletesEvidence: true, message: "Evidence was not deleted because this browser could not retain the reset safely." };
    }
    replaceRecords([]);
    return { ok: true, changed: true, requiresConfirmation: false, deletesEvidence: true, message: "Submitted microscope evidence was deleted." };
  }, [persist, replaceRecords]);

  return {
    records,
    warning,
    loaded,
    storageMode,
    currentStorageMode: () => storageModeRef.current,
    save,
    saveMany,
    importJson,
    exportJson,
    print,
    reset,
    resetPolicy: evidenceResetPolicy,
  } as const;
}
