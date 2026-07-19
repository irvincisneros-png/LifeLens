export type CheckResult = Readonly<{
  valid: boolean;
  correct: boolean;
  feedback: string;
}>;

export const microscopeQuestions = [
  {
    id: "magnification-40",
    outcome: "3.2.5",
    concept: "total magnification",
    difficulty: "core",
    representation: "calculation",
    misconception: "objective alone or addition",
    prompt: "A microscope has a 10× eyepiece and a 40× objective. What is the total magnification?",
    answer: "400×",
    help: {
      prompt: "Decide whether the two lens magnifications should be added or multiplied.",
      hint: "Total magnification = eyepiece magnification × objective magnification.",
      worked: "10 × 40 = 400, so the total magnification is 400×.",
    },
  },
  {
    id: "resolution-limit",
    outcome: "3.2.5",
    concept: "magnification and resolution",
    difficulty: "core",
    representation: "multiple choice",
    misconception: "more magnification always reveals more detail",
    prompt: "What can happen when magnification increases beyond the useful detail in a source image?",
    answer: "The image becomes larger without revealing new reliable detail",
    options: [
      {
        label: "New organelles always become visible",
        feedback: "Higher magnification cannot reveal organelles that the optical setup or source did not resolve.",
      },
      {
        label: "The image becomes larger without revealing new reliable detail",
        feedback: "Magnification enlarges the view, while useful detail remains limited by resolution and the source.",
      },
      {
        label: "The field of view becomes wider",
        feedback: "With the same eyepiece and instrument, field of view becomes narrower as objective power increases.",
      },
    ],
    help: {
      prompt: "Separate image size from image detail.",
      hint: "Magnification cannot create information that the source did not capture.",
      worked: "The image can become larger while resolution stays limited, so no new reliable detail appears.",
    },
  },
] as const;

export function validateCheckAnswer(questionId: string, answer: unknown): CheckResult {
  if (questionId === "magnification-40") return validateMagnification(answer);
  if (questionId === "resolution-limit") {
    if (typeof answer !== "string" || answer.trim() === "") {
      return { valid: false, correct: false, feedback: "Choose one response before checking your answer." };
    }
    if (Array.from(answer).length > 240) {
      return { valid: false, correct: false, feedback: "The answer is longer than this check allows." };
    }
    if (answer === "The image becomes larger without revealing new reliable detail") {
      return { valid: true, correct: true, feedback: "Correct. Magnification enlarges the view, while useful detail is limited by resolution and the source." };
    }
    if (answer === "New organelles always become visible") {
      return { valid: true, correct: false, feedback: "Not yet. Higher magnification cannot reveal organelles that the optical setup or source did not resolve." };
    }
    if (answer === "The field of view becomes wider") {
      return { valid: true, correct: false, feedback: "Not yet. With the same eyepiece and instrument, field of view becomes narrower as objective power increases." };
    }
    return { valid: false, correct: false, feedback: "That response is outside this validated question bank." };
  }
  return { valid: false, correct: false, feedback: "This question is not part of the released microscope check." };
}

function validateMagnification(answer: unknown): CheckResult {
  if (typeof answer !== "string" && typeof answer !== "number") {
    return { valid: false, correct: false, feedback: "Enter a total magnification before checking." };
  }
  const raw = String(answer).trim();
  if (raw === "") return { valid: false, correct: false, feedback: "Enter a total magnification before checking." };
  if (Array.from(raw).length > 32) {
    return { valid: false, correct: false, feedback: "The magnification answer is too long; enter one number with an optional × symbol." };
  }
  if (/µm|mm|cm|metre|meter/i.test(raw)) {
    return { valid: true, correct: false, feedback: "Magnification is a ratio written with ×, not a length unit." };
  }
  if (!/^\d+(?:\.0+)?(?:\s*[×x])?$/.test(raw)) {
    return { valid: false, correct: false, feedback: "Use a number with an optional × symbol, such as 400×." };
  }
  const numeric = Number(raw.replace(/[×x]/g, "").trim());
  if (numeric === 400) {
    return { valid: true, correct: true, feedback: "Correct. 10× eyepiece × 40× objective = 400× total magnification." };
  }
  if (numeric === 50) {
    return { valid: true, correct: false, feedback: "You added the lens values. Total magnification is found by multiplying them." };
  }
  if (numeric === 40 || numeric === 10) {
    return { valid: true, correct: false, feedback: "That is one lens value, not the total. Multiply eyepiece by objective." };
  }
  return { valid: true, correct: false, feedback: "Check the two lens values and multiply the eyepiece by the objective." };
}

export type CerResponse = Readonly<{ claim: string; evidence: string; reasoning: string }>;

export function validateCer(response: unknown): Readonly<{ valid: boolean; feedback: readonly string[] }> {
  const feedback: string[] = [];
  if (!isRecord(response) || !isBoundedText(response.claim) || !isBoundedText(response.evidence) || !isBoundedText(response.reasoning)) {
    return { valid: false, feedback: ["Provide separate claim, evidence and reasoning text within the 2,000-character limit."] };
  }
  const claim = response.claim.trim();
  const evidence = response.evidence.trim();
  const reasoning = response.reasoning.trim();
  const fields = [claim, evidence, reasoning];
  if (fields.some((field) => Array.from(field).length < 20 || !hasMeaningfulLanguage(field))) {
    feedback.push("Write distinct, meaningful claim, evidence and reasoning statements rather than repeated or filler words.");
  }
  const combined = fields.join(" ").toLowerCase();
  if (/more magnification always (means|shows|gives).*detail/.test(combined)) {
    feedback.push("Revise the claim: magnification enlarges an image, but resolution and source detail limit what can be seen.");
  }
  if (/all organelles/.test(combined)) feedback.push("Do not claim that all organelles are visible with this microscope setup.");
  if (!/(field of view|fov)/i.test(claim)) feedback.push("The claim must state a relationship involving field of view.");
  const hasRecordedFov = /(?:field of view|fov)[^.!?]{0,80}\b\d+(?:\.\d+)?\s*(?:µm|μm|mm)\b|\b\d+(?:\.\d+)?\s*(?:µm|μm|mm)\b[^.!?]{0,80}(?:field of view|fov)/i.test(evidence);
  const hasRecordedMagnification = /\b(?:4|10|40)\s*×\s*objective\b|\b(?:40|100|400)\s*×\s*(?:total\s+)?magnification\b/i.test(evidence);
  if (!hasRecordedFov || !hasRecordedMagnification) {
    feedback.push("The evidence field must include a recorded field-of-view value with units and a named objective or total magnification.");
  }
  if (!/(because|therefore|so that|this shows|this supports)/.test(reasoning.toLowerCase())) {
    feedback.push("Link the evidence to the claim using scientific reasoning, not a list of observations.");
  }
  if (!/(inverse|narrow|decreas|smaller|resolution|source detail|captured detail)/i.test(reasoning)) {
    feedback.push("Reasoning must explain the inverse field-of-view relationship or the source-resolution limit.");
  }
  return { valid: feedback.length === 0, feedback };
}

export type HelpLevel = "prompt" | "hint" | "worked";

export function helpForAttempt(
  questionId: string,
  attempts: number,
  requested: HelpLevel,
): Readonly<{ available: boolean; text: string }> {
  const question = microscopeQuestions.find((candidate) => candidate.id === questionId);
  if (!question) return { available: false, text: "This help item is not available." };
  if (requested === "hint" && attempts < 1) return { available: false, text: "Try the question once before opening the targeted hint." };
  if (requested === "worked" && attempts < 2) return { available: false, text: "Make two attempts before opening worked reasoning." };
  return { available: true, text: question.help[requested] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBoundedText(value: unknown): value is string {
  return typeof value === "string" && Array.from(value).length <= 2000;
}

function hasMeaningfulLanguage(value: string): boolean {
  if (/\b(?:lorem ipsum|asdf|qwerty|blah blah)\b/i.test(value)) return false;
  const words = value.toLowerCase().match(/[a-zµ×]+/g) ?? [];
  return words.length >= 6 && new Set(words).size >= 4;
}
