import { describe, expect, it } from "vitest";
import { APP_VERSION } from "@/src/app/version";
import {
  AUTOMATED_PRACTICE_OUTCOMES,
  DEFERRED_OR_REVIEW_ONLY_OUTCOMES,
  PRACTICE_QUESTION_BANK,
  practiceOutcomeSetsAreDisjoint,
  questionForPracticeId,
  validatePracticeQuestionBank,
} from "@/src/assessment/practice-question-bank";
import {
  PRACTICE_ATTEMPTS_KEY,
  PRACTICE_ATTEMPTS_SCHEMA,
  PRACTICE_ATTEMPTS_SESSION_KEY,
  PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY,
  PRACTICE_ATTEMPTS_VERSION,
  LOCAL_PRACTICE_USE_NOTICE,
  appendPracticeAttempt,
  createPracticeAttempt,
  practiceHelpForAttempts,
  practiceOutcomeReadiness,
  readPracticeAttempts,
  resetPracticeAttempts,
} from "@/src/assessment/practice-attempt-store";

class TestStorage {
  readonly values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}
class FailingStorage extends TestStorage {
  override setItem(): void {
    throw new Error("storage blocked");
  }
}

const now = new Date("2026-07-18T00:00:00.000Z");
const firstQuestion = "practice-cell-theory-a";
const secondQuestion = "practice-cell-theory-b";

describe("released local practice-question bank", () => {
  it("contains exactly the approved automated outcomes and enough independent nonvisual checks for each", () => {
    expect(validatePracticeQuestionBank(PRACTICE_QUESTION_BANK)).toEqual([]);
    expect(
      new Set(
        PRACTICE_QUESTION_BANK.questions.map((question) => question.outcome),
      ),
    ).toEqual(new Set(AUTOMATED_PRACTICE_OUTCOMES));
    expect(
      PRACTICE_QUESTION_BANK.questions.some((question) =>
        ["3.1.7", "3.2.7", "3.2.11", "3.3.1"].includes(question.outcome),
      ),
    ).toBe(false);
    expect(
      PRACTICE_QUESTION_BANK.questions.every(
        (question) => question.representation === "text-selected-response",
      ),
    ).toBe(true);
    expect(
      practiceOutcomeSetsAreDisjoint(
        AUTOMATED_PRACTICE_OUTCOMES,
        DEFERRED_OR_REVIEW_ONLY_OUTCOMES,
      ),
    ).toBe(true);
  });

  it("rejects hostile banks with duplicate IDs, forbidden outcomes, unsupported keys and missing release metadata", () => {
    const hostile = structuredClone(PRACTICE_QUESTION_BANK) as unknown as {
      questions: Array<Record<string, unknown>>;
    };
    hostile.questions[1] = {
      ...hostile.questions[1]!,
      id: hostile.questions[0]!.id,
      outcome: "3.1.7",
      surprise: true,
    };
    hostile.questions[2] = {
      ...hostile.questions[2]!,
      help: { prompt: "Only a prompt", hint: "", worked: "" },
      provenance: {
        sourceId: "x",
        sourceVersion: "0",
        title: "short",
        localOnly: false,
      },
      scope: { included: "x" },
      representation: "image-only",
      options: [
        { id: "correct", label: "yes", correct: true, explanation: "okay" },
      ],
    };
    const errors = validatePracticeQuestionBank(hostile);
    expect(errors.join(" ")).toMatch(
      /unsupported|unimplemented|deferred|teacher-review|help|provenance|scope|nonvisual|three to five/i,
    );
  });

  it("requires a misconception and explanation for every distractor", () => {
    const hostile = structuredClone(PRACTICE_QUESTION_BANK) as unknown as {
      questions: Array<{ options: Array<Record<string, unknown>> }>;
    };
    const option = hostile.questions[0]!.options[1]!;
    delete option.misconception;
    expect(validatePracticeQuestionBank(hostile).join(" ")).toMatch(
      /invalid option|distractor/i,
    );
  });

  it("rejects forced overlap with a deferred, evidence-only or review-only outcome and altered source provenance", () => {
    const hostile = structuredClone(PRACTICE_QUESTION_BANK) as unknown;
    expect(
      validatePracticeQuestionBank(hostile, {
        automated: [...AUTOMATED_PRACTICE_OUTCOMES, "3.2.7"],
        excluded: DEFERRED_OR_REVIEW_ONLY_OUTCOMES,
      }).join(" "),
    ).toMatch(/disjoint/i);
    const altered = structuredClone(PRACTICE_QUESTION_BANK) as unknown as {
      questions: Array<{ provenance: Record<string, unknown> }>;
    };
    altered.questions[0]!.provenance.sourceVersion = "invented-v99";
    expect(validatePracticeQuestionBank(altered).join(" ")).toMatch(
      /underlying source, engine or configuration/i,
    );
  });
});

describe("practice attempts and release gates", () => {
  it("locks hint and worked help behind one then two attempts", () => {
    expect(practiceHelpForAttempts(firstQuestion, [], "prompt").available).toBe(
      true,
    );
    expect(practiceHelpForAttempts(firstQuestion, [], "hint").available).toBe(
      false,
    );
    expect(practiceHelpForAttempts(firstQuestion, [], "worked").available).toBe(
      false,
    );
    const one = [createPracticeAttempt(firstQuestion, "distractor-1", now)];
    expect(practiceHelpForAttempts(firstQuestion, one, "hint").available).toBe(
      true,
    );
    expect(
      practiceHelpForAttempts(firstQuestion, one, "worked").available,
    ).toBe(false);
    const two = [
      ...one,
      createPracticeAttempt(
        firstQuestion,
        "correct",
        new Date("2026-07-18T00:00:01.000Z"),
      ),
    ];
    expect(
      practiceHelpForAttempts(firstQuestion, two, "worked").available,
    ).toBe(true);
  });

  it("offers only local practice-ready guidance after several correct answers across two questions", () => {
    const oneQuestion = [
      createPracticeAttempt(firstQuestion, "correct", now),
      createPracticeAttempt(
        firstQuestion,
        "correct",
        new Date("2026-07-18T00:00:01.000Z"),
      ),
      createPracticeAttempt(
        firstQuestion,
        "correct",
        new Date("2026-07-18T00:00:02.000Z"),
      ),
    ];
    expect(practiceOutcomeReadiness(oneQuestion, "3.2.1")).toBe("developing");
    const diverse = [
      ...oneQuestion.slice(0, 2),
      createPracticeAttempt(
        secondQuestion,
        "correct",
        new Date("2026-07-18T00:00:03.000Z"),
      ),
    ];
    expect(practiceOutcomeReadiness(diverse, "3.2.1")).toBe("practice-ready");
    expect(LOCAL_PRACTICE_USE_NOTICE).toMatch(
      /not authenticated mastery.*Progress records/i,
    );
  });

  it("falls back to session storage and resumes the session-authoritative attempts without stale local overwrite", () => {
    const persistent = new FailingStorage();
    const session = new TestStorage();
    const attempt = createPracticeAttempt(firstQuestion, "correct", now);
    expect(
      appendPracticeAttempt([], attempt, persistent, session, now).tier,
    ).toBe("session");
    expect(readPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [attempt],
      tier: "session",
    });
    const stale = new TestStorage();
    stale.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: "old",
        updatedAt: now.toISOString(),
        attempts: [],
      }),
    );
    for (const [key, value] of session.values) stale.setItem(key, value);
    expect(readPracticeAttempts(stale, stale, now)).toMatchObject({
      attempts: [attempt],
      tier: "session",
    });
  });

  it("migrates a valid v1 record by re-deriving protected question metadata", () => {
    const question = questionForPracticeId(firstQuestion)!;
    const persistent = new TestStorage();
    const session = new TestStorage();
    persistent.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: 1,
        updatedAt: now.toISOString(),
        attempts: [
          {
            id: "attempt-v1-safe",
            questionId: question.id,
            answerId: "correct",
            correct: true,
            attemptedAt: now.toISOString(),
          },
        ],
      }),
    );
    const loaded = readPracticeAttempts(persistent, session, now);
    expect(loaded).toMatchObject({ tier: "persistent", migrated: true });
    expect(loaded.attempts[0]).toMatchObject({
      outcome: "3.2.1",
      representation: "text-selected-response",
    });
  });

  it("rejects tampered attempt fields instead of accepting a claimed correct answer", () => {
    const persistent = new TestStorage();
    const session = new TestStorage();
    session.setItem(
      PRACTICE_ATTEMPTS_SESSION_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: "test",
        updatedAt: now.toISOString(),
        attempts: [
          {
            id: "attempt-tampered",
            questionId: firstQuestion,
            outcome: "3.2.1",
            representation: "text-selected-response",
            answerId: "distractor-1",
            correct: true,
            attemptedAt: now.toISOString(),
          },
        ],
      }),
    );
    expect(readPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [],
      tier: "memory",
    });
  });

  it("rejects a future envelope or one predating its latest attempt, while a forged-valid local record remains guidance only", () => {
    const persistent = new TestStorage();
    const session = new TestStorage();
    // This shape can be constructed without any identity or server signature.
    // Even when it validates, it must mean only local practice guidance.
    const forged = [
      {
        id: "attempt-forged-one",
        questionId: firstQuestion,
        outcome: "3.2.1" as const,
        representation: "text-selected-response" as const,
        answerId: "correct",
        correct: true,
        attemptedAt: "2026-07-18T00:00:00.000Z",
      },
      {
        id: "attempt-forged-two",
        questionId: secondQuestion,
        outcome: "3.2.1" as const,
        representation: "text-selected-response" as const,
        answerId: "correct",
        correct: true,
        attemptedAt: "2026-07-18T00:00:01.000Z",
      },
      {
        id: "attempt-forged-three",
        questionId: firstQuestion,
        outcome: "3.2.1" as const,
        representation: "text-selected-response" as const,
        answerId: "correct",
        correct: true,
        attemptedAt: "2026-07-18T00:00:02.000Z",
      },
    ];
    persistent.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: APP_VERSION,
        updatedAt: "2026-07-18T00:00:02.000Z",
        attempts: forged,
      }),
    );
    expect(readPracticeAttempts(persistent, session, now).attempts).toEqual(
      forged,
    );
    expect(practiceOutcomeReadiness(forged, "3.2.1")).toBe("practice-ready");
    expect(LOCAL_PRACTICE_USE_NOTICE).toContain("not authenticated mastery");
    expect(LOCAL_PRACTICE_USE_NOTICE).toContain("Progress records");
    persistent.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: "some-other-build",
        updatedAt: "2026-07-18T00:00:02.000Z",
        attempts: forged,
      }),
    );
    expect(readPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [],
      tier: "memory",
    });
    persistent.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: APP_VERSION,
        updatedAt: "2026-07-18T00:06:00.000Z",
        attempts: forged,
      }),
    );
    expect(readPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [],
      tier: "memory",
    });
    persistent.setItem(
      PRACTICE_ATTEMPTS_KEY,
      JSON.stringify({
        schema: PRACTICE_ATTEMPTS_SCHEMA,
        version: PRACTICE_ATTEMPTS_VERSION,
        applicationVersion: APP_VERSION,
        updatedAt: "2026-07-17T23:59:59.000Z",
        attempts: forged,
      }),
    );
    expect(readPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [],
      tier: "memory",
    });
  });

  it("clears in-tab attempts honestly when authoritative or total storage reset fails", () => {
    const oldSession = new FailingStorage();
    oldSession.values.set(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "true");
    oldSession.values.set(
      PRACTICE_ATTEMPTS_SESSION_KEY,
      "old-session-envelope",
    );
    expect(
      resetPracticeAttempts(new TestStorage(), oldSession, now),
    ).toMatchObject({
      attempts: [],
      tier: "memory",
      warning: expect.stringMatching(/cleared.*may return after reload/i),
    });
    expect(oldSession.getItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY)).toBe(
      "true",
    );

    expect(
      resetPracticeAttempts(new FailingStorage(), new FailingStorage(), now),
    ).toMatchObject({
      attempts: [],
      tier: "memory",
      warning: expect.stringMatching(/cleared.*may return after reload/i),
    });
  });

  it("clears stale persistent attempts as well as the session-authoritative copy", () => {
    const persistent = new TestStorage();
    const session = new TestStorage();
    persistent.setItem(PRACTICE_ATTEMPTS_KEY, "stale-persistent-envelope");
    session.setItem(PRACTICE_ATTEMPTS_SESSION_AUTHORITY_KEY, "true");
    session.setItem(PRACTICE_ATTEMPTS_SESSION_KEY, "current-session-envelope");

    expect(resetPracticeAttempts(persistent, session, now)).toMatchObject({
      attempts: [],
      tier: "session",
      warning: expect.stringMatching(/persistent and session storage/i),
    });
    expect(
      JSON.parse(persistent.getItem(PRACTICE_ATTEMPTS_KEY)!),
    ).toMatchObject({ attempts: [] });
    expect(
      JSON.parse(session.getItem(PRACTICE_ATTEMPTS_SESSION_KEY)!),
    ).toMatchObject({ attempts: [] });
  });
});
