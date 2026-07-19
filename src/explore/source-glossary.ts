export const GLOSSARY_SCHEMA = "lifelens.source-glossary" as const;
export const GLOSSARY_VERSION = 1 as const;

export type GlossaryTopic = "Cells" | "Classification and life" | "Habitat";

export type GlossarySource = Readonly<{
  id: string;
  title: string;
  publisher: string;
  url: string;
  checkedAt: string;
  sourceVersion: string;
}>;

export type GlossaryTerm = Readonly<{
  id: string;
  term: string;
  topic: GlossaryTopic;
  definition: string;
  sourceId: GlossarySource["id"];
  locator: string;
  limitation?: string;
}>;

export const GLOSSARY_SOURCES = [
  {
    id: "openstax-eukaryotic-cells",
    title: "Biology 2e, 4.3 Eukaryotic Cells",
    publisher: "OpenStax",
    url: "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells",
    checkedAt: "2026-07-18",
    sourceVersion: "cell-compare-v1 / organelles-functions-v1",
  },
  {
    id: "openstax-cells",
    title: "Biology 2e, 4.1 Studying Cells",
    publisher: "OpenStax",
    url: "https://openstax.org/books/biology-2e/pages/4-1-studying-cells",
    checkedAt: "2026-07-18",
    sourceVersion: "cell-theory-scale-v1",
  },
  {
    id: "openstax-photosynthesis",
    title: "Biology 2e, 8.1 Overview of Photosynthesis",
    publisher: "OpenStax",
    url: "https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis",
    checkedAt: "2026-07-18",
    sourceVersion: "cell-processes-v1",
  },
  {
    id: "openstax-respiration-introduction",
    title: "Biology 2e, Cellular Respiration: Introduction",
    publisher: "OpenStax",
    url: "https://openstax.org/books/biology-2e/pages/7-introduction",
    checkedAt: "2026-07-18",
    sourceVersion: "cell-processes-v1",
  },
  {
    id: "openstax-organisation",
    title: "Biology 2e, 1.2 Themes and Concepts of Biology",
    publisher: "OpenStax",
    url: "https://openstax.org/books/biology-2e/pages/1-2-themes-and-concepts-of-biology",
    checkedAt: "2026-07-18",
    sourceVersion: "cell-organisation-v1",
  },
  {
    id: "iczn-article-5",
    title: "ICZN Article 5: Principle of Binominal Nomenclature",
    publisher: "International Commission on Zoological Nomenclature",
    url: "https://code.iczn.org/chapter-2-the-number-of-words-in-the-scientific-names-of-animals/article-5-principle-of-binominal-nomenclature/",
    checkedAt: "2026-07-17",
    sourceVersion: "taxonomy-path-and-binomial-v1",
  },
  {
    id: "nsw-estuary-plants",
    title: "Plants in estuaries",
    publisher: "NSW Environment and Heritage",
    url: "https://www.environment.nsw.gov.au/topics/water/estuaries/biodiversity-in-estuaries/plants-in-estuaries",
    checkedAt: "2026-07-18",
    sourceVersion: "illawarra-habitat-v1",
  },
  {
    id: "nsw-estuary-entrance",
    title: "Estuary entrance management",
    publisher: "NSW Environment and Heritage",
    url: "https://www.environment.nsw.gov.au/topics/water/estuaries/protecting-and-managing-estuaries/estuary-entrance-management",
    checkedAt: "2026-07-18",
    sourceVersion: "illawarra-habitat-v1",
  },
] as const satisfies readonly GlossarySource[];

export const GLOSSARY_TERMS = [
  {
    id: "cell",
    term: "Cell",
    topic: "Cells",
    definition: "The basic unit of structure and function in living things.",
    sourceId: "openstax-cells",
    locator: "Cell theory section",
    limitation:
      "This is an introductory cell-theory statement, not a size claim for every cell.",
  },
  {
    id: "cell-membrane",
    term: "Cell membrane",
    topic: "Cells",
    definition:
      "A selectively permeable boundary that regulates movement of substances into and out of a cell.",
    sourceId: "openstax-eukaryotic-cells",
    locator: "Plasma Membrane",
  },
  {
    id: "cytoplasm",
    term: "Cytoplasm",
    topic: "Cells",
    definition:
      "The cell region containing cytosol and organelles, where many chemical reactions occur.",
    sourceId: "openstax-eukaryotic-cells",
    locator: "Cytoplasm",
  },
  {
    id: "nucleus",
    term: "Nucleus",
    topic: "Cells",
    definition:
      "A structure that contains most of a eukaryotic cell’s DNA; gene expression helps regulate cell activities.",
    sourceId: "openstax-eukaryotic-cells",
    locator: "The Nucleus & Ribosomes",
  },
  {
    id: "mitochondria",
    term: "Mitochondria",
    topic: "Cells",
    definition:
      "Sites of cellular respiration that transfer energy from food molecules for cell activities.",
    sourceId: "openstax-eukaryotic-cells",
    locator: "Mitochondria",
    limitation: "They do not create energy.",
  },
  {
    id: "chloroplasts",
    term: "Chloroplasts",
    topic: "Cells",
    definition:
      "Sites of photosynthesis in plant and algal cells, using light energy to build energy-rich chemical substances.",
    sourceId: "openstax-eukaryotic-cells",
    locator: "Chloroplasts",
    limitation:
      "The selected cell comparison model does not claim every plant cell visibly shows chloroplasts.",
  },
  {
    id: "photosynthesis",
    term: "Photosynthesis",
    topic: "Cells",
    definition:
      "A simplified model in which carbon dioxide and water are rearranged to make glucose and oxygen, while light energy is transferred into chemical stores.",
    sourceId: "openstax-photosynthesis",
    locator: "Overview and Figure 8.5",
    limitation: "The model stands for many linked biochemical steps.",
  },
  {
    id: "cellular-respiration",
    term: "Cellular respiration",
    topic: "Cells",
    definition:
      "A process in which cells transfer energy from food molecules for cell activities; plant and animal cells both carry it out.",
    sourceId: "openstax-respiration-introduction",
    locator: "Opening overview",
    limitation:
      "The LifeLens model is introductory and does not represent every reaction.",
  },
  {
    id: "tissue",
    term: "Tissue",
    topic: "Cells",
    definition:
      "A level of organisation made from cells, represented in this site between a specialised cell and an organ.",
    sourceId: "openstax-organisation",
    locator: "Cells → tissues → organs → organ systems → organisms",
    limitation:
      "The route uses selected linear teaching chains; real organs can contain several tissue types.",
  },
  {
    id: "organ",
    term: "Organ",
    topic: "Cells",
    definition:
      "A level of organisation represented in this site between tissue and an organ system.",
    sourceId: "openstax-organisation",
    locator: "Cells → tissues → organs → organ systems → organisms",
  },
  {
    id: "binomial-scientific-name",
    term: "Binomial scientific name",
    topic: "Classification and life",
    definition:
      "A two-word scientific name written as genus followed by specific epithet in the checked animal naming examples.",
    sourceId: "iczn-article-5",
    locator: "Principle of Binominal Nomenclature",
    limitation:
      "The taxonomy route validates only its four audited animal teaching records.",
  },
  {
    id: "estuary",
    term: "Estuary",
    topic: "Habitat",
    definition:
      "A coastal water environment where conditions such as saltiness and tidal water movement are considered in the Lake Illawarra activity.",
    sourceId: "nsw-estuary-entrance",
    locator:
      "Lake Illawarra case study: tidal patterns, water flows and salinity",
    limitation:
      "The activity’s virtual records do not establish an organism’s presence at a particular moment.",
  },
  {
    id: "pneumatophores",
    term: "Pneumatophores (aerial roots)",
    topic: "Habitat",
    definition:
      "Mangrove aerial roots described in the source in connection with saline, waterlogged mud and low-oxygen sediment.",
    sourceId: "nsw-estuary-plants",
    locator: "Mangrove adaptations",
    limitation:
      "This is a general adaptation explanation, not a local measurement of one root.",
  },
] as const satisfies readonly GlossaryTerm[];

export const GLOSSARY_TOPICS: readonly GlossaryTopic[] = [
  "Cells",
  "Classification and life",
  "Habitat",
];

export function glossarySourceFor(id: string): GlossarySource | undefined {
  return GLOSSARY_SOURCES.find((source) => source.id === id);
}

export function glossaryTermsFor(
  query: string,
  topic: GlossaryTopic | "All",
): readonly GlossaryTerm[] {
  const normalized = query.trim().toLocaleLowerCase("en-AU");
  return GLOSSARY_TERMS.filter((entry) => {
    const matchesTopic = topic === "All" || entry.topic === topic;
    const searchable =
      `${entry.term} ${entry.definition} ${entry.topic}`.toLocaleLowerCase(
        "en-AU",
      );
    return matchesTopic && (!normalized || searchable.includes(normalized));
  });
}

export function validateGlossary(
  value: unknown,
  sources: readonly GlossarySource[] = GLOSSARY_SOURCES,
): readonly string[] {
  if (!Array.isArray(value)) return ["Glossary terms must be an array."];
  const errors: string[] = [];
  const ids = new Set<string>();
  const terms = new Set<string>();
  for (const entry of value) {
    if (
      !plain(entry) ||
      typeof entry.id !== "string" ||
      typeof entry.term !== "string" ||
      typeof entry.topic !== "string" ||
      typeof entry.definition !== "string" ||
      typeof entry.sourceId !== "string" ||
      typeof entry.locator !== "string"
    ) {
      errors.push("Each glossary term must include its source and locator.");
      continue;
    }
    if (ids.has(entry.id) || terms.has(entry.term.toLocaleLowerCase("en-AU")))
      errors.push(`Glossary term is not unique: ${entry.term}`);
    ids.add(entry.id);
    terms.add(entry.term.toLocaleLowerCase("en-AU"));
    if (!(GLOSSARY_TOPICS as readonly string[]).includes(entry.topic))
      errors.push(`Glossary topic is not released: ${entry.topic}`);
    if (entry.definition.trim().length < 30 || entry.locator.trim().length < 3)
      errors.push(
        `Glossary term ${entry.id} lacks a useful definition or source locator.`,
      );
    if (
      !sources.some(
        (source) => source.id === entry.sourceId && source.sourceVersion.trim(),
      )
    )
      errors.push(
        `Glossary term ${entry.id} has no registered source/version.`,
      );
    if (
      /aboriginal|torres strait|first nations|indigenous/i.test(
        `${entry.term} ${entry.definition}`,
      )
    )
      errors.push("Deferred 3.1.7 content cannot enter the glossary.");
  }
  return errors;
}

function plain(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
