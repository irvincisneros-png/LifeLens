import { exposedRoutes, type ExposedRoute } from "@/src/app/route-manifest";

export const EXPLORE_CATALOGUE_VERSION = 1 as const;

export type ExploreTopic =
  "Cells" | "Investigate" | "Classification and life" | "Study tools";

export type ExploreEntry = Readonly<{
  path: ExposedRoute["path"];
  topic: ExploreTopic;
  purpose: string;
  sourceScope: string;
}>;

/**
 * This is deliberately an index of released, bounded routes—not a new
 * evidence source or a replacement for the activity source cards.
 */
export const EXPLORE_ENTRIES = [
  {
    path: "/cells/theory-scale",
    topic: "Cells",
    purpose:
      "Build a bounded organism-to-cell scale model and test the three statements of cell theory.",
    sourceScope: "OpenStax cell-theory and scale references",
  },
  {
    path: "/cells/compare",
    topic: "Cells",
    purpose:
      "Compare selected plant and animal cell teaching models with stated occurrence limits.",
    sourceScope: "OpenStax selected eukaryotic-cell model",
  },
  {
    path: "/cells/organelles",
    topic: "Cells",
    purpose:
      "Connect five required cell structures with introductory, qualified functions.",
    sourceScope: "OpenStax eukaryotic-cell reference",
  },
  {
    path: "/cells/processes",
    topic: "Cells",
    purpose:
      "Trace a simplified model of photosynthesis and cellular respiration.",
    sourceScope: "OpenStax photosynthesis, respiration and cell references",
  },
  {
    path: "/cells/specialisation",
    topic: "Cells",
    purpose:
      "Link selected specialised-cell features to functions without treating diagrams as observations.",
    sourceScope: "OpenStax and NCBI selected-cell references",
  },
  {
    path: "/cells/organisation",
    topic: "Cells",
    purpose:
      "Arrange bounded human and flowering-plant cell-to-organism chains.",
    sourceScope: "OpenStax organisation reference",
  },
  {
    path: "/microscope",
    topic: "Investigate",
    purpose:
      "Use a model microscope to compare source-linked authentic evidence and record observations.",
    sourceScope:
      "Route-specific microscope evidence register; human science review pending",
  },
  {
    path: "/microscope/drawing",
    topic: "Investigate",
    purpose:
      "Make a scientific drawing or structured non-visual equivalent from microscope evidence.",
    sourceScope:
      "Route-specific microscope evidence register; human science review pending",
  },
  {
    path: "/investigations/prepared-slides",
    topic: "Investigate",
    purpose:
      "Prepare a teacher-review-only record for a real prepared-slide practical.",
    sourceScope:
      "Teacher-selected physical slide context; no virtual observation claim",
  },
  {
    path: "/living/evidence",
    topic: "Classification and life",
    purpose:
      "Sort a bounded set of evidence claims about characteristics shared by living things.",
    sourceScope: "Pinned claim-level living-evidence source set",
  },
  {
    path: "/classify/purpose",
    topic: "Classification and life",
    purpose: "Explain why shared, evidence-based classification is useful.",
    sourceScope: "Route-specific bounded teaching set",
  },
  {
    path: "/classify/compare",
    topic: "Classification and life",
    purpose: "Compare structural features in a limited teaching collection.",
    sourceScope: "Pinned classification-comparison source set",
  },
  {
    path: "/classify/keys",
    topic: "Classification and life",
    purpose: "Interpret and build a bounded dichotomous key.",
    sourceScope: "Pinned key teaching set",
  },
  {
    path: "/classify/taxonomy",
    topic: "Classification and life",
    purpose:
      "Trace an audited seven-rank path and a checked binomial scientific name.",
    sourceScope: "Australian Faunal Directory and ICZN references",
  },
  {
    path: "/habitat/investigate",
    topic: "Classification and life",
    purpose:
      "Build a cautious Lake Illawarra habitat observation record and adaptation report.",
    sourceScope: "NSW and Wollongong source-linked habitat records",
  },
  {
    path: "/dossier",
    topic: "Classification and life",
    purpose:
      "Build one fixed-source eastern grey kangaroo dossier with an annotated evidence-scope diagram.",
    sourceScope: "Fixed Australian Museum, AFD and general-biology sources",
  },
  {
    path: "/practice",
    topic: "Study tools",
    purpose:
      "Use self-recorded local practice with attempt-gated help; it never creates Progress evidence.",
    sourceScope: "Questions are linked to released route provenance",
  },
  {
    path: "/mastery",
    topic: "Study tools",
    purpose:
      "Use a fixed, local-only bank of validated challenge templates without creating Progress evidence or an authenticated mastery claim.",
    sourceScope:
      "Each template pins a released route and local source identifier",
  },
] as const satisfies readonly ExploreEntry[];

export const EXPLORE_TOPICS: readonly ExploreTopic[] = [
  "Cells",
  "Investigate",
  "Classification and life",
  "Study tools",
];

export function exploreEntriesFor(
  topic: ExploreTopic | "All",
): readonly (ExploreEntry & ExposedRoute)[] {
  return EXPLORE_ENTRIES.filter(
    (entry) => topic === "All" || entry.topic === topic,
  ).map((entry) => {
    const route = exposedRoutes.find(
      (candidate) => candidate.path === entry.path,
    );
    if (!route)
      throw new Error(`Explore entry ${entry.path} is not a released route.`);
    return { ...entry, ...route };
  });
}

export function validateExploreCatalogue(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return ["Explore catalogue must be an array."];
  const errors: string[] = [];
  const paths = new Set<string>();
  for (const entry of value) {
    if (
      !plain(entry) ||
      typeof entry.path !== "string" ||
      typeof entry.topic !== "string" ||
      typeof entry.purpose !== "string" ||
      typeof entry.sourceScope !== "string"
    ) {
      errors.push(
        "Each explore entry needs only path, topic, purpose and source scope text.",
      );
      continue;
    }
    if (paths.has(entry.path))
      errors.push(`Duplicate explore path: ${entry.path}`);
    paths.add(entry.path);
    if (!exposedRoutes.some((route) => route.path === entry.path))
      errors.push(`Explore path is not released: ${entry.path}`);
    if (!(EXPLORE_TOPICS as readonly string[]).includes(entry.topic))
      errors.push(`Unknown explore topic: ${entry.topic}`);
    if (
      entry.purpose.trim().length < 30 ||
      entry.sourceScope.trim().length < 12
    )
      errors.push(`Explore entry ${entry.path} lacks useful bounded context.`);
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
