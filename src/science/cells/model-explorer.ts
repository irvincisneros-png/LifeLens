/**
 * View-only data for the cell-model explorer.  It deliberately has no evidence
 * writer: diagrams are teaching models and are never microscope observations.
 */
export const CELL_MODEL_SOURCES = [
  {
    id: "openstax-eukaryotes",
    title: "OpenStax Biology 2e, 4.3 Eukaryotic Cells",
    url: "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells",
    locator: "Animal Cells versus Plant Cells; Fungal Cells",
  },
  {
    id: "openstax-prokaryotes",
    title: "OpenStax Biology 2e, 4.2 Prokaryotic Cells",
    url: "https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells",
    locator: "Prokaryotic cells; nucleoid region",
  },
] as const;

export const CELL_MODELS = [
  {
    id: "plant",
    label: "Selected plant model",
    shape: "plant",
    sourceId: "openstax-eukaryotes",
    structures: [
      "membrane",
      "cytoplasm",
      "nucleus",
      "mitochondria",
      "cell-wall",
      "chloroplast",
      "vacuole",
    ],
    note: "A selected typical plant teaching model. It does not describe every plant cell.",
  },
  {
    id: "animal",
    label: "Selected animal model",
    shape: "animal",
    sourceId: "openstax-eukaryotes",
    structures: ["membrane", "cytoplasm", "nucleus", "mitochondria"],
    note: "A selected typical animal teaching model. Animal cells vary in shape and internal detail.",
  },
  {
    id: "fungal",
    label: "Bounded fungal comparison",
    shape: "fungal",
    sourceId: "openstax-eukaryotes",
    structures: [
      "membrane",
      "cytoplasm",
      "nucleus",
      "mitochondria",
      "cell-wall",
    ],
    note: "Bounded comparison only: fungal cells are eukaryotic and are not represented as plant cells with chloroplasts.",
  },
  {
    id: "bacterial",
    label: "Bounded bacterial comparison",
    shape: "bacterial",
    sourceId: "openstax-prokaryotes",
    structures: ["membrane", "cytoplasm", "dna-region"],
    note: "Bounded comparison only: bacterial cells have no membrane-bound nucleus and are not tiny animal cells.",
  },
] as const;

export type CellModelId = (typeof CELL_MODELS)[number]["id"];
export type CellModelStructureId =
  | "membrane"
  | "cytoplasm"
  | "nucleus"
  | "mitochondria"
  | "cell-wall"
  | "chloroplast"
  | "vacuole"
  | "dna-region";

export const MODEL_STRUCTURE_DETAILS: Readonly<
  Record<CellModelStructureId, Readonly<{ label: string; function: string }>>
> = {
  membrane: {
    label: "Cell membrane",
    function:
      "A selective boundary that regulates movement of substances into and out of the cell.",
  },
  cytoplasm: {
    label: "Cytoplasm",
    function: "A cell region where many chemical reactions occur.",
  },
  nucleus: {
    label: "Nucleus containing DNA",
    function:
      "Contains most DNA; gene expression helps regulate cell activities.",
  },
  mitochondria: {
    label: "Mitochondria",
    function:
      "Sites of cellular respiration that transfer energy from food molecules for cell activities.",
  },
  "cell-wall": {
    label: "Cell wall",
    function:
      "A supporting outer layer in the selected plant and bounded fungal models.",
  },
  chloroplast: {
    label: "Chloroplast",
    function: "Site of photosynthesis in the selected plant model.",
  },
  vacuole: {
    label: "Large central vacuole",
    function:
      "A large central vacuole is included in the selected plant model.",
  },
  "dna-region": {
    label: "DNA region",
    function:
      "The bounded bacterial model has DNA in a region, not inside a membrane-bound nucleus.",
  },
};

export function modelFor(id: CellModelId) {
  return CELL_MODELS.find((model) => model.id === id)!;
}

export function modelIncludes(
  model: CellModelId,
  structure: CellModelStructureId,
): boolean {
  return modelFor(model).structures.includes(structure as never);
}
