import { fieldOfViewMicrometres } from "./engine";
import type { MicroscopeSlide, Objective } from "./types";

export type MeasurementResult =
  | Readonly<{ valid: true; occupiedFraction: number; micrometres: number; display: string; uncertainty: string }>
  | Readonly<{ valid: false; error: string }>;

export function estimateSpecimenSize(
  slide: MicroscopeSlide,
  objective: Objective,
  rawFraction: unknown,
): MeasurementResult {
  const field = fieldOfViewMicrometres(slide, objective);
  if (field === null) {
    return { valid: false, error: "This slide is qualitative only, so LifeLens will not invent a size estimate." };
  }
  const parsed = parseOccupiedFraction(rawFraction);
  if (!parsed.valid) return parsed;
  const micrometres = field * parsed.occupiedFraction;
  return {
    valid: true,
    occupiedFraction: parsed.occupiedFraction,
    micrometres,
    display: `${formatWarranted(micrometres)} µm`,
    uncertainty: slide.calibration.status === "calibrated"
      ? `approximately ±${slide.calibration.uncertaintyPercent}% from the stated calibration`
      : "qualitative only",
  };
}

export function parseOccupiedFraction(value: unknown):
  | Readonly<{ valid: true; occupiedFraction: number }>
  | Readonly<{ valid: false; error: string }> {
  if (typeof value !== "number" && typeof value !== "string") {
    return { valid: false, error: "Enter a fraction greater than 0 and no more than 1." };
  }
  let numeric: number;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") return { valid: false, error: "Enter the fraction of the field occupied." };
    if (!/^(?:0(?:\.\d+)?|1(?:\.0+)?)$/.test(trimmed)) {
      return { valid: false, error: "Use a decimal from greater than 0 to 1, such as 0.35; commas and exponents are not accepted." };
    }
    numeric = Number(trimmed);
  } else {
    numeric = value;
  }
  if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 1) {
    return { valid: false, error: "The occupied fraction must be greater than 0 and no more than 1." };
  }
  return { valid: true, occupiedFraction: numeric };
}

export function scaleBar(
  slide: MicroscopeSlide,
  objective: Objective,
  viewportDiameterCssPixels: number,
): Readonly<{ specimenMicrometres: number; cssPixels: number }> | null {
  const field = fieldOfViewMicrometres(slide, objective);
  if (field === null || !Number.isFinite(viewportDiameterCssPixels) || viewportDiameterCssPixels <= 0) return null;
  const target = field * 0.22;
  const power = 10 ** Math.floor(Math.log10(target));
  const normalised = target / power;
  const nice = normalised >= 5 ? 5 : normalised >= 2 ? 2 : 1;
  const specimenMicrometres = nice * power;
  return {
    specimenMicrometres,
    cssPixels: viewportDiameterCssPixels * (specimenMicrometres / field),
  };
}

function formatWarranted(value: number): string {
  if (value >= 100) return String(Math.round(value));
  if (value >= 10) return value.toFixed(1).replace(/\.0$/, "");
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
