import { APP_VERSION } from "@/src/app/version";
import {
  PRACTICE_QUESTION_BANK,
  questionForPracticeId,
  type NonVisualRepresentation,
  type PracticeOutcome,
} from "./practice-question-bank";

export const PRACTICE_ATTEMPTS_KEY = "lifelens:v1:practice-attempts";
export const PRACTICE_ATTEMPTS_SESSION_KEY =
  "lifelens:v1:practice-attempts:session";
export const PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY =
  "lifelens:v1:practice-attempts:session-authority";
export const PRACTICE_ATTEMPTS_SCHEMA = "lifelens.practice-attempts" as const;
export const PRACTICE_ATTEMPTS_VERSION = 2 as const;
export const MAX_PRACTICE_ATTEMPTS_BYTES = 512 * 1024;

export type PracticeAttempt = Readonly<{
  id: string;
  questionId: string;
  outcome: PracticeOutcome;
  representation: NonVisualRepresentation;
  answerId: string;
  correct: boolean;
  attemptedAt: string;
}>;
export type PracticeAttemptsEnvelope = Readonly<{
  schema: typeof PRACTICE_ATTEMPTS_SCHEMA;
  version: typeof PRACTICE_ATTEMPTS_VERSION;
  applicationVersion: string;
  updatedAt: string;
  attempts: readonly PracticeAttempt[];
}>;
export type PracticeAttemptLoad = Readonly<{
  attempts: readonly PracticeAttempt[];
  tier: "persistent" | "session" | "memory";
  warning: string | null;
  migrated: boolean;
}>;
export type PracticeAttemptSave = Readonly<{
  attempts: readonly PracticeAttempt[];
  tier: "persistent" | "session" | "memory" | "invalid";
  warning: string | null;
}>;
/** Local guidance only: it is never authenticated mastery or progress evidence. */
export type PracticeReadinessStatus =
  "not-started" | "developing" | "practice-ready";
export type PracticeHelpLevel = "prompt" | "hint" | "worked";
type Store = Pick<Storage, "getItem" | "setItem">;
const farFuture = new Date("9999-12-31T23:59:59.999Z");
export const LOCAL_PRACTICE_USE_NOTICE =
  "Local practice guidance only. Saved attempts are not authenticated mastery, teacher-reviewed evidence or Progress records.";

export function createPracticeAttempt(
  questionId: string,
  answerId: string,
  now = new Date(),
): PracticeAttempt {
  const question = questionForPracticeId(questionId);
  const option = question?.options.find((item) => item.id === answerId);
  if (!question || !option)
    throw new Error(
      "Practice attempt does not match the released local question bank.",
    );
  return {
    id: `attempt-${now.getTime()}-${randomToken()}`,
    questionId,
    outcome: question.outcome,
    representation: question.representation,
    answerId,
    correct: option.correct,
    attemptedAt: now.toISOString(),
  };
}

export function createPracticeAttemptsEnvelope(
  attempts: readonly PracticeAttempt[],
  now = new Date(),
): PracticeAttemptsEnvelope {
  if (!validAttempts(attempts, now))
    throw new Error(
      "Practice attempts are invalid or do not match the released question bank.",
    );
  return {
    schema: PRACTICE_ATTEMPTS_SCHEMA,
    version: PRACTICE_ATTEMPTS_VERSION,
    applicationVersion: APP_VERSION,
    updatedAt: now.toISOString(),
    attempts,
  };
}

/**
 * Reads a current envelope or safely migrates the former v1 record shape. A
 * session-authority marker prevents stale persistent records overriding a
 * successful session-only fallback.
 */
export function readPracticeAttempts(
  persistent: Store,
  session: Store,
  now = new Date(),
): PracticeAttemptLoad {
  const sessionAuthoritative = sessionAuthorityActive(session);
  const local = sessionAuthoritative
    ? emptyRead()
    : readEnvelope(persistent, PRACTICE_ATTEMPTS_KEY, now);
  if (local.ok)
    return {
      attempts: local.attempts,
      tier: "persistent",
      warning: null,
      migrated: local.migrated,
    };
  const temporary = readEnvelope(session, PRACTICE_ATTEMPTS_SESSION_KEY, now);
  if (temporary.ok)
    return {
      attempts: temporary.attempts,
      tier: "session",
      warning:
        "Persistent storage is unavailable. Practice attempts will remain available only for this browser session.",
      migrated: temporary.migrated,
    };
  return {
    attempts: [],
    tier: local.bad || temporary.bad ? "memory" : "persistent",
    warning:
      local.bad || temporary.bad
        ? "Saved practice attempts were invalid, stale or tampered and were ignored."
        : null,
    migrated: false,
  };
}

export function appendPracticeAttempt(
  current: readonly PracticeAttempt[],
  attempt: PracticeAttempt,
  persistent: Store,
  session: Store,
  now = new Date(),
): PracticeAttemptSave {
  if (
    !validAttempts(current, now) ||
    !validAttempt(attempt, now) ||
    current.some((item) => item.id === attempt.id)
  ) {
    return {
      attempts: current,
      tier: "invalid",
      warning:
        "The practice attempt was not saved because it is invalid or duplicated.",
    };
  }
  const attempts = [...current, attempt];
  const encoded = JSON.stringify(createPracticeAttemptsEnvelope(attempts, now));
  if (
    new TextEncoder().encode(encoded).byteLength > MAX_PRACTICE_ATTEMPTS_BYTES
  ) {
    return {
      attempts: current,
      tier: "memory",
      warning:
        "Practice attempts exceed the 512 KB device-storage limit and were not saved.",
    };
  }
  if (sessionAuthorityActive(session))
    return writeSession(attempts, session, now);
  try {
    persistent.setItem(PRACTICE_ATTEMPTS_KEY, encoded);
    try {
      session.setItem(PRACTICE_ATTEMPTS_SESSION_KEY, encoded);
      session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "false");
    } catch {
      /* The persistent copy remains authoritative. */
    }
    return { attempts, tier: "persistent", warning: null };
  } catch {
    return writeSession(attempts, session, now);
  }
}

export function resetPracticeAttempts(
  persistent: Store,
  session: Store,
  now = new Date(),
): PracticeAttemptSave {
  const attempts: readonly PracticeAttempt[] = [];
  const encoded = JSON.stringify(createPracticeAttemptsEnvelope(attempts, now));
  if (sessionAuthorityActive(session)) {
    let persistentCleared = false;
    try {
      persistent.setItem(PRACTICE_ATTEMPTS_KEY, encoded);
      persistentCleared = true;
    } catch {
      /* The session copy can still be cleared honestly below. */
    }
    try {
      session.setItem(PRACTICE_ATTEMPTS_SESSION_KEY, encoded);
      session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "true");
      return {
        attempts,
        tier: "session",
        warning: persistentCleared
          ? "Local practice attempts were deleted from persistent and session storage."
          : "Session-authoritative local practice attempts were deleted for this browser session; older persistent attempts may return after the session ends.",
      };
    } catch {
      return {
        attempts,
        tier: "memory",
        warning:
          "The in-tab practice attempts were cleared, but browser storage is unavailable. Older saved attempts may return after reload.",
      };
    }
  }
  try {
    persistent.setItem(PRACTICE_ATTEMPTS_KEY, encoded);
    try {
      session.setItem(PRACTICE_ATTEMPTS_SESSION_KEY, encoded);
      session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "false");
    } catch {
      // The empty persistent envelope remains authoritative.
    }
    return { attempts, tier: "persistent", warning: null };
  } catch {
    try {
      session.setItem(PRACTICE_ATTEMPTS_SESSION_KEY, encoded);
      session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "true");
      return {
        attempts,
        tier: "session",
        warning:
          "Persistent storage is unavailable. Local practice attempts were deleted for this browser session.",
      };
    } catch {
      return {
        attempts,
        tier: "memory",
        warning:
          "The in-tab practice attempts were cleared, but browser storage is unavailable. Older saved attempts may return after reload.",
      };
    }
  }
}

export function practiceHelpForAttempts(
  questionId: string,
  attempts: readonly PracticeAttempt[],
  requested: PracticeHelpLevel,
): Readonly<{ available: boolean; text: string }> {
  const question = questionForPracticeId(questionId);
  if (!question)
    return {
      available: false,
      text: "This help item is not part of the released local question bank.",
    };
  const count = attempts.filter(
    (attempt) =>
      attempt.questionId === questionId && validAttempt(attempt, farFuture),
  ).length;
  if (requested === "hint" && count < 1)
    return {
      available: false,
      text: "Try this question once before opening the targeted hint.",
    };
  if (requested === "worked" && count < 2)
    return {
      available: false,
      text: "Make two attempts before opening the worked reasoning.",
    };
  return { available: true, text: question.help[requested] };
}

/**
 * This is a local practice recommendation only. It must never be treated as
 * authenticated mastery, evidence of work, or an input to Progress.
 */
export function practiceOutcomeReadiness(
  attempts: readonly PracticeAttempt[],
  outcome: PracticeOutcome,
): PracticeReadinessStatus {
  const relevant = attempts.filter(
    (attempt) =>
      validAttempt(attempt, farFuture) && attempt.outcome === outcome,
  );
  if (relevant.length === 0) return "not-started";
  const correct = relevant.filter((attempt) => attempt.correct);
  if (
    correct.length < 3 ||
    new Set(correct.map((attempt) => attempt.questionId)).size < 2
  )
    return "developing";
  return "practice-ready";
}

export function isValidPracticeAttempt(
  value: unknown,
  now = new Date(),
): value is PracticeAttempt {
  return validAttempt(value, now);
}

function writeSession(
  attempts: readonly PracticeAttempt[],
  session: Store,
  now: Date,
): PracticeAttemptSave {
  try {
    session.setItem(
      PRACTICE_ATTEMPTS_SESSION_KEY,
      JSON.stringify(createPracticeAttemptsEnvelope(attempts, now)),
    );
    session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "true");
    return {
      attempts,
      tier: "session",
      warning:
        "Persistent storage is unavailable. Practice attempts will remain available only for this browser session.",
    };
  } catch {
    return {
      attempts,
      tier: "memory",
      warning:
        "Browser storage is unavailable. Practice attempts remain only while this tab stays open.",
    };
  }
}

function readEnvelope(storage: Store, key: string, now: Date): ReadResult {
  try {
    const raw = storage.getItem(key);
    if (!raw) return emptyRead();
    if (new TextEncoder().encode(raw).byteLength > MAX_PRACTICE_ATTEMPTS_BYTES)
      return { ...emptyRead(), bad: true };
    const value: unknown = JSON.parse(raw);
    const current = parseCurrentEnvelope(value, now);
    if (current)
      return { ok: true, bad: false, attempts: current, migrated: false };
    const migrated = parseV1Envelope(value, now);
    if (migrated)
      return { ok: true, bad: false, attempts: migrated, migrated: true };
    return { ...emptyRead(), bad: true };
  } catch {
    return { ...emptyRead(), bad: true };
  }
}
type ReadResult = Readonly<{
  ok: boolean;
  bad: boolean;
  attempts: readonly PracticeAttempt[];
  migrated: boolean;
}>;
function emptyRead(): ReadResult {
  return { ok: false, bad: false, attempts: [], migrated: false };
}

function parseCurrentEnvelope(
  value: unknown,
  now: Date,
): readonly PracticeAttempt[] | null {
  if (
    !plainRecord(value) ||
    !exactKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "attempts",
    ]) ||
    value.schema !== PRACTICE_ATTEMPTS_SCHEMA ||
    value.version !== PRACTICE_ATTEMPTS_VERSION ||
    value.applicationVersion !== APP_VERSION ||
    !exactIso(value.updatedAt) ||
    !Array.isArray(value.attempts) ||
    !validAttempts(value.attempts, now) ||
    !envelopeTimingValid(value.updatedAt, value.attempts, now)
  )
    return null;
  return value.attempts;
}

/** v1 lacked redundant outcome and representation; both are re-derived from the released bank. */
function parseV1Envelope(
  value: unknown,
  now: Date,
): readonly PracticeAttempt[] | null {
  if (
    !plainRecord(value) ||
    !exactKeys(value, ["schema", "version", "updatedAt", "attempts"]) ||
    value.schema !== PRACTICE_ATTEMPTS_SCHEMA ||
    value.version !== 1 ||
    !exactIso(value.updatedAt) ||
    !Array.isArray(value.attempts)
  )
    return null;
  const migrated: PracticeAttempt[] = [];
  for (const item of value.attempts) {
    if (
      !plainRecord(item) ||
      !exactKeys(item, [
        "id",
        "questionId",
        "answerId",
        "correct",
        "attemptedAt",
      ]) ||
      typeof item.id !== "string" ||
      typeof item.questionId !== "string" ||
      typeof item.answerId !== "string" ||
      typeof item.correct !== "boolean" ||
      !exactIso(item.attemptedAt)
    )
      return null;
    const question = questionForPracticeId(item.questionId);
    const option = question?.options.find(
      (candidate) => candidate.id === item.answerId,
    );
    if (!question || !option || option.correct !== item.correct) return null;
    migrated.push({
      id: item.id,
      questionId: item.questionId,
      outcome: question.outcome,
      representation: question.representation,
      answerId: item.answerId,
      correct: item.correct,
      attemptedAt: item.attemptedAt,
    });
  }
  return validAttempts(migrated, now) &&
    envelopeTimingValid(value.updatedAt, migrated, now)
    ? migrated
    : null;
}

function validAttempts(
  value: unknown,
  now: Date,
): value is readonly PracticeAttempt[] {
  return (
    Array.isArray(value) &&
    value.every((attempt) => validAttempt(attempt, now)) &&
    new Set(value.map((attempt) => attempt.id)).size === value.length
  );
}
function validAttempt(value: unknown, now: Date): value is PracticeAttempt {
  if (
    !plainRecord(value) ||
    !exactKeys(value, [
      "id",
      "questionId",
      "outcome",
      "representation",
      "answerId",
      "correct",
      "attemptedAt",
    ]) ||
    typeof value.id !== "string" ||
    !/^attempt-[A-Za-z0-9-]{5,140}$/.test(value.id) ||
    !bounded(value.questionId, 8, 160) ||
    !bounded(value.answerId, 2, 80) ||
    typeof value.correct !== "boolean" ||
    !exactIso(value.attemptedAt) ||
    Date.parse(value.attemptedAt) > now.getTime() + 5 * 60_000
  )
    return false;
  const question = questionForPracticeId(value.questionId);
  const option = question?.options.find(
    (candidate) => candidate.id === value.answerId,
  );
  return Boolean(
    question &&
    option &&
    question.outcome === value.outcome &&
    question.representation === value.representation &&
    option.correct === value.correct,
  );
}
function envelopeTimingValid(
  updatedAt: string,
  attempts: readonly PracticeAttempt[],
  now: Date,
): boolean {
  const updated = Date.parse(updatedAt);
  if (updated > now.getTime() + 5 * 60_000) return false;
  const latestAttempt = attempts.reduce(
    (latest, attempt) => Math.max(latest, Date.parse(attempt.attemptedAt)),
    Number.NEGATIVE_INFINITY,
  );
  return updated >= latestAttempt;
}
function sessionAuthorityActive(session: Pick<Storage, "getItem">): boolean {
  try {
    return session.getItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY) === "true";
  } catch {
    return false;
  }
}
function randomToken(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}
function bounded(value: unknown, min: number, max: number): value is string {
  return (
    typeof value === "string" &&
    Array.from(value.trim()).length >= min &&
    Array.from(value).length <= max
  );
}
function exactIso(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    new Date(value).toISOString() === value
  );
}
function plainRecord(value: unknown): value is Record<string, unknown> {
  try {
    return (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      Object.getPrototypeOf(value) === Object.prototype
    );
  } catch {
    return false;
  }
}
function exactKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

// Keep the local bank referenced so bundlers retain the release contract even
// before an interface imports a particular question by ID.
void PRACTICE_QUESTION_BANK.schema;
