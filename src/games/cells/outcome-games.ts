import {
  CELL_SCALE_IDS,
  type ScaleOrderResponse,
} from "@/src/science/cells/theory-scale-engine";
import { CELL_STRUCTURES, type StructureId } from "@/src/science/cells/compare-engine";
import { CELL_PROCESSES } from "@/src/science/cells/processes-engine";
import { SPECIALISED_CELLS, type SpecialisedCellId } from "@/src/science/cells/specialisation-engine";

export const CELLS_GAME_CODES = [
  "3.2.1",
  "3.2.2",
  "3.2.3",
  "3.2.4",
  "3.2.6",
  "3.2.8",
  "3.2.9",
  "3.2.10",
] as const;

export type CellsGameCode = (typeof CELLS_GAME_CODES)[number];

export const SCALE_LABELS: Readonly<
  Record<(typeof CELL_SCALE_IDS)[number], string>
> = {
  organism: "Organism",
  tissue: "Tissue",
  cell: "Cell",
  mitochondrion: "Mitochondrion",
};

export const INITIAL_SCALE_ORDER: ScaleOrderResponse["order"] = [
  "cell",
  "mitochondrion",
  "organism",
  "tissue",
];

export const COMMON_CELL_STRUCTURES = CELL_STRUCTURES.filter(
  (structure) => structure.occurrence === "both",
);

export const CELL_COMPARISON_STRUCTURES = CELL_STRUCTURES;

export const CELL_PROCESS_MODELS = CELL_PROCESSES.map((process) => ({
  id: process.id,
  label: process.label,
  location: process.location,
  inputs: process.matterInputs,
  outputs: process.matterOutputs,
  energy:
    process.id === "photosynthesis"
      ? "Light energy is stored in food molecules."
      : "Energy from food molecules is transferred for cell activities.",
  appliesTo: process.id === "photosynthesis" ? "Selected plant model" : "Selected plant and animal models",
}));

export function isCellsGameCode(value: string): value is CellsGameCode {
  return (CELLS_GAME_CODES as readonly string[]).includes(value);
}

export function moveItem<T>(
  items: readonly T[],
  index: number,
  direction: -1 | 1,
): readonly T[] {
  const target = index + direction;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length)
    return items;
  const next = [...items];
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
}

export function isCommonStructure(id: StructureId): boolean {
  return COMMON_CELL_STRUCTURES.some((structure) => structure.id === id);
}

export function featureForCell(id: SpecialisedCellId): string | undefined {
  return SPECIALISED_CELLS.find((cell) => cell.id === id)?.feature;
}
