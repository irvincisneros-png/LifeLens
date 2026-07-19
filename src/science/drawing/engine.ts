import type { DrawingLabelLine, DrawingPoint, DrawingTransition } from "./types";

export const DRAWING_CURSOR_STEP = 0.05;
export const MAX_OUTLINE_POINTS = 200;
export const MAX_DRAWING_LABELS = 12;

export function isDrawingPoint(value: unknown): value is DrawingPoint {
  return isRecord(value)
    && typeof value.x === "number"
    && Number.isFinite(value.x)
    && value.x >= 0
    && value.x <= 1
    && typeof value.y === "number"
    && Number.isFinite(value.y)
    && value.y >= 0
    && value.y <= 1;
}

export function pointerToDrawingPoint(
  clientX: unknown,
  clientY: unknown,
  bounds: Readonly<{ left: number; top: number; width: number; height: number }>,
): DrawingPoint | null {
  if (
    typeof clientX !== "number" || !Number.isFinite(clientX)
    || typeof clientY !== "number" || !Number.isFinite(clientY)
    || ![bounds.left, bounds.top, bounds.width, bounds.height].every(Number.isFinite)
    || bounds.width <= 0 || bounds.height <= 0
  ) return null;
  return {
    x: clamp01((clientX - bounds.left) / bounds.width),
    y: clamp01((clientY - bounds.top) / bounds.height),
  };
}

export function moveDrawingCursor(cursor: DrawingPoint, key: string): DrawingTransition<DrawingPoint> {
  if (!isDrawingPoint(cursor)) return unchanged({ x: 0.5, y: 0.5 }, "The drawing cursor was reset to the centre.");
  if (key === "Home") return changed({ x: 0.5, y: 0.5 }, "Drawing cursor centred.");
  const delta: Record<string, DrawingPoint> = {
    ArrowLeft: { x: -DRAWING_CURSOR_STEP, y: 0 },
    ArrowRight: { x: DRAWING_CURSOR_STEP, y: 0 },
    ArrowUp: { x: 0, y: -DRAWING_CURSOR_STEP },
    ArrowDown: { x: 0, y: DRAWING_CURSOR_STEP },
  };
  const movement = delta[key];
  if (!movement) return unchanged(cursor, "Use the arrow keys to move, Home to centre and Enter to apply the selected tool.");
  const next = { x: clamp01(cursor.x + movement.x), y: clamp01(cursor.y + movement.y) };
  if (next.x === cursor.x && next.y === cursor.y) return unchanged(cursor, "The drawing cursor is at the edge.");
  return changed(next, `Drawing cursor at ${percent(next.x)}% across and ${percent(next.y)}% down.`);
}

export function addOutlinePoint(
  points: readonly DrawingPoint[],
  point: unknown,
): DrawingTransition<readonly DrawingPoint[]> {
  if (!Array.isArray(points) || !points.every(isDrawingPoint)) return unchanged([], "The existing outline was invalid and was not changed.");
  if (!isDrawingPoint(point)) return unchanged(points, "Outline points need finite X and Y coordinates from 0 to 100 percent.");
  if (points.length >= MAX_OUTLINE_POINTS) return unchanged(points, `The outline is limited to ${MAX_OUTLINE_POINTS} points.`);
  const previous = points.at(-1);
  if (previous && Math.hypot(previous.x - point.x, previous.y - point.y) < 0.005) {
    return unchanged(points, "Move the cursor before adding another outline point.");
  }
  return changed([...points, point], `Outline point ${points.length + 1} added.`);
}

export function eraseNearestPoint(
  points: readonly DrawingPoint[],
  target: unknown,
  maximumDistance = 0.08,
): DrawingTransition<readonly DrawingPoint[]> {
  if (!Array.isArray(points) || !points.every(isDrawingPoint) || !isDrawingPoint(target)) {
    return unchanged(points, "A valid drawing position is needed to erase a point.");
  }
  let nearestIndex = -1;
  let nearestDistance = Number.POSITIVE_INFINITY;
  points.forEach((point, index) => {
    const distance = Math.hypot(point.x - target.x, point.y - target.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });
  if (nearestIndex < 0 || nearestDistance > maximumDistance) return unchanged(points, "No outline point is close enough to erase.");
  return changed(points.filter((_, index) => index !== nearestIndex), `Outline point ${nearestIndex + 1} erased.`);
}

export function addStructuredFeature(
  features: readonly string[],
  feature: unknown,
  allowedFeatures: readonly string[],
): DrawingTransition<readonly string[]> {
  if (typeof feature !== "string" || !allowedFeatures.includes(feature)) {
    return unchanged(features, "Choose a feature that is observable in the reviewed source.");
  }
  if (features.includes(feature)) return unchanged(features, `${feature} is already recorded.`);
  return changed([...features, feature], `${feature} added to the structured drawing.`);
}

export function addLabelLine(
  lines: readonly DrawingLabelLine[],
  line: unknown,
  allowedFeatures: readonly string[],
): DrawingTransition<readonly DrawingLabelLine[]> {
  if (!isDrawingLabelLine(line) || !allowedFeatures.includes(line.feature)) {
    return unchanged(lines, "Choose an observable feature and valid label coordinates.");
  }
  if (lines.length >= MAX_DRAWING_LABELS) return unchanged(lines, `Scientific drawings are limited to ${MAX_DRAWING_LABELS} labels.`);
  if (lines.some((candidate) => candidate.feature === line.feature)) return unchanged(lines, `${line.feature} is already labelled.`);
  if (lines.some((candidate) => labelLinesCross(candidate, line))) {
    return unchanged(lines, "Move the label so its leader line does not cross another label line.");
  }
  return changed([...lines, line], `${line.feature} label added without crossing another leader line.`);
}

export function isDrawingLabelLine(value: unknown): value is DrawingLabelLine {
  return isRecord(value)
    && typeof value.feature === "string"
    && value.feature.trim().length > 0
    && isDrawingPoint(value.anchor)
    && typeof value.labelY === "number"
    && Number.isFinite(value.labelY)
    && value.labelY >= 0
    && value.labelY <= 1;
}

export function labelLinesCross(left: DrawingLabelLine, right: DrawingLabelLine): boolean {
  if (!isDrawingLabelLine(left) || !isDrawingLabelLine(right)) return true;
  const leftOrder = Math.sign(left.anchor.y - right.anchor.y);
  const labelOrder = Math.sign(left.labelY - right.labelY);
  return leftOrder !== 0 && labelOrder !== 0 && leftOrder !== labelOrder;
}

function changed<T>(value: T, message: string): DrawingTransition<T> {
  return { value, changed: true, message };
}

function unchanged<T>(value: T, message: string): DrawingTransition<T> {
  return { value, changed: false, message };
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, Number(value.toFixed(4))));
}

function percent(value: number): number {
  return Math.round(value * 100);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
