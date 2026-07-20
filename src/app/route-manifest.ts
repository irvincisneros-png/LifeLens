export type ExposedRoute = Readonly<{
  path:
    | "/"
    | "/play"
    | "/about"
    | "/microscope"
    | "/microscope/drawing"
    | "/living/evidence"
    | "/habitat/investigate"
    | "/investigations/prepared-slides"
    | "/cells/theory-scale"
    | "/cells/compare"
    | "/cells/organelles"
    | "/cells/processes"
    | "/cells/specialisation"
    | "/cells/organisation"
    | "/classify/purpose"
    | "/classify/compare"
    | "/classify/keys"
    | "/classify/taxonomy"
    | "/dossier"
    | "/practice"
    | "/mastery"
    | "/explore"
    | "/progress"
    | "/teacher";
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  releaseStatus: "complete";
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  navigation: boolean;
}>;

export const exposedRoutes = [
  {
    path: "/",
    label: "Learning map",
    shortLabel: "Home",
    title: "Learning map | LifeLens",
    description: "The LifeLens Year 7 learning map.",
    releaseStatus: "complete",
    stage: 1,
    navigation: true,
  },
  {
    path: "/play",
    label: "Outcome mini-games",
    shortLabel: "Mini-games",
    title: "Outcome mini-games | LifeLens",
    description:
      "Launch a short visual simulation for every released LifeLens outcome.",
    releaseStatus: "complete",
    stage: 6,
    navigation: true,
  },
  {
    path: "/microscope",
    label: "Virtual microscope",
    shortLabel: "Microscope",
    title: "Virtual microscope | LifeLens",
    description:
      "Operate a model microscope and compare authentic microscope evidence.",
    releaseStatus: "complete",
    stage: 2,
    navigation: true,
  },
  {
    path: "/microscope/drawing",
    label: "Scientific drawing",
    shortLabel: "Drawing",
    title: "Scientific drawing | LifeLens",
    description:
      "Create a scientific drawing or structured non-visual equivalent from reviewed microscope evidence.",
    releaseStatus: "complete",
    stage: 2,
    navigation: false,
  },
  {
    path: "/living/evidence",
    label: "Evidence for life",
    shortLabel: "Living things",
    title: "Evidence for living things | LifeLens",
    description:
      "Sort 12 precisely qualified cases and construct a sourced non-virus CER.",
    releaseStatus: "complete",
    stage: 4,
    navigation: true,
  },
  {
    path: "/investigations/prepared-slides",
    label: "Prepared slides",
    shortLabel: "Prepared slides",
    title: "Teacher-supervised prepared slides | LifeLens",
    description:
      "A teacher-review-only record scaffold for a real prepared-slide practical.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/habitat/investigate",
    label: "Lake Illawarra habitat",
    shortLabel: "Habitat",
    title: "Lake Illawarra habitat investigation | LifeLens",
    description:
      "Build a sourced Lake Illawarra observation record and a cautious adaptation report.",
    releaseStatus: "complete",
    stage: 4,
    navigation: true,
  },
  {
    path: "/cells/theory-scale",
    label: "Cell theory and scale",
    shortLabel: "Cell theory",
    title: "Cell theory and scale | LifeLens",
    description:
      "Order a bounded organism-to-cell scale model and explain cell theory.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/cells/compare",
    label: "Plant and animal cells",
    shortLabel: "Cell comparison",
    title: "Compare plant and animal cells | LifeLens",
    description:
      "Identify shared structures and write a limitation-aware comparison of selected plant and animal cell models.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/cells/organelles",
    label: "Organelle functions",
    shortLabel: "Organelles",
    title: "Organelle functions | LifeLens",
    description:
      "Match five cell structures to bounded functions and correct a flawed model.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/cells/processes",
    label: "Cellular processes",
    shortLabel: "Processes",
    title: "Photosynthesis and respiration | LifeLens",
    description:
      "Trace matter and energy through linked photosynthesis and cellular-respiration models.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/cells/specialisation",
    label: "Specialised cells",
    shortLabel: "Specialisation",
    title: "Specialised cells | LifeLens",
    description:
      "Link six declared specialised-cell features with their functions using careful causal language.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/cells/organisation",
    label: "Cellular organisation",
    shortLabel: "Organisation",
    title: "Cellular organisation | LifeLens",
    description:
      "Build declared cell-to-organism hierarchy chains for selected human and flowering-plant examples.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/classify/purpose",
    label: "Why classification?",
    shortLabel: "Classification",
    title: "Why use classification? | LifeLens",
    description:
      "Organise a small collection and explain why shared, evidence-based classification matters.",
    releaseStatus: "complete",
    stage: 3,
    navigation: true,
  },
  {
    path: "/classify/compare",
    label: "Feature comparison",
    shortLabel: "Compare features",
    title: "Compare structural features | LifeLens",
    description:
      "Build an evidence-limited matrix to compare structural features within and between teaching groups.",
    releaseStatus: "complete",
    stage: 3,
    navigation: true,
  },
  {
    path: "/classify/keys",
    label: "Dichotomous keys",
    shortLabel: "Keys",
    title: "Dichotomous keys | LifeLens",
    description:
      "Interpret and build a validated dichotomous key for a bounded teaching set.",
    releaseStatus: "complete",
    stage: 3,
    navigation: true,
  },
  {
    path: "/classify/taxonomy",
    label: "Taxonomy",
    shortLabel: "Taxonomy",
    title: "Taxonomy and scientific names | LifeLens",
    description:
      "Trace an audited seven-rank path and construct a correctly formatted binomial scientific name.",
    releaseStatus: "complete",
    stage: 4,
    navigation: true,
  },
  {
    path: "/dossier",
    label: "Kangaroo dossier",
    shortLabel: "Dossier",
    title: "Eastern grey kangaroo dossier | LifeLens",
    description:
      "Build a source-scoped organism dossier with an annotated evidence-scope diagram for Macropus giganteus.",
    releaseStatus: "complete",
    stage: 5,
    navigation: true,
  },
  {
    path: "/practice",
    label: "Practice",
    shortLabel: "Practice",
    title: "Local practice | LifeLens",
    description:
      "Use released local science practice questions without creating Progress evidence.",
    releaseStatus: "complete",
    stage: 6,
    navigation: true,
  },
  {
    path: "/mastery",
    label: "Mastery challenge",
    shortLabel: "Mastery",
    title: "Local mastery challenge | LifeLens",
    description:
      "Use a fixed local-only challenge bank without creating authenticated mastery or Progress evidence.",
    releaseStatus: "complete",
    stage: 6,
    navigation: true,
  },
  {
    path: "/explore",
    label: "Explore",
    shortLabel: "Explore",
    title: "Explore and glossary | LifeLens",
    description:
      "Find released learning routes and carefully source-scoped science definitions.",
    releaseStatus: "complete",
    stage: 6,
    navigation: true,
  },
  {
    path: "/progress",
    label: "My evidence",
    shortLabel: "Evidence",
    title: "Anonymous progress | LifeLens",
    description:
      "Anonymous local evidence status for released LifeLens activities.",
    releaseStatus: "complete",
    stage: 3,
    navigation: true,
  },
  {
    path: "/teacher",
    label: "Teacher presentation",
    shortLabel: "Teacher",
    title: "Teacher presentation | LifeLens",
    description:
      "A read-only released-route board and microscope presenter with configured display presets; human review remains pending.",
    releaseStatus: "complete",
    stage: 2,
    navigation: true,
  },
  {
    path: "/about",
    label: "About LifeLens",
    shortLabel: "About",
    title: "About | LifeLens",
    description:
      "Sources, limitations, accessibility and privacy for LifeLens.",
    releaseStatus: "complete",
    stage: 1,
    navigation: true,
  },
] as const satisfies readonly ExposedRoute[];

export type NavGroupId =
  | "microscope"
  | "cells"
  | "classification"
  | "investigations"
  | "study"
  | "teacher";

export type NavGroup = Readonly<{
  id: NavGroupId;
  label: string;
  paths: readonly ExposedRoute["path"][];
}>;

/**
 * The single presentation-layer grouping for the primary desktop navigation
 * and mobile navigation sheet. Every route exposed in primary navigation is
 * represented exactly once; route release state continues to live above.
 */
export const navGroups = [
  { id: "microscope", label: "Microscope", paths: ["/", "/microscope"] },
  {
    id: "cells",
    label: "Cells",
    paths: [
      "/cells/theory-scale",
      "/cells/compare",
      "/cells/organelles",
      "/cells/processes",
      "/cells/specialisation",
      "/cells/organisation",
    ],
  },
  {
    id: "classification",
    label: "Classification",
    paths: [
      "/classify/purpose",
      "/classify/compare",
      "/classify/keys",
      "/classify/taxonomy",
    ],
  },
  {
    id: "investigations",
    label: "Investigations",
    paths: [
      "/living/evidence",
      "/investigations/prepared-slides",
      "/habitat/investigate",
      "/dossier",
    ],
  },
  {
    id: "study",
    label: "Play & study",
    paths: ["/play", "/practice", "/mastery", "/explore", "/progress", "/about"],
  },
  { id: "teacher", label: "Teacher", paths: ["/teacher"] },
] as const satisfies readonly NavGroup[];

export const aboutAnchors = [
  { id: "sources", label: "Sources" },
  { id: "limitations", label: "Limitations" },
  { id: "accessibility", label: "Accessibility" },
  { id: "privacy", label: "Privacy" },
] as const;

export type AboutAnchor = (typeof aboutAnchors)[number]["id"];

/** Primary learning-map cards. Support routes such as About, Progress, Teacher
 * and the microscope drawing companion are deliberately not separate modules. */
export const learningMapModulePaths = [
  "/microscope",
  "/practice",
  "/mastery",
  "/explore",
  "/cells/theory-scale",
  "/cells/compare",
  "/cells/organelles",
  "/cells/processes",
  "/cells/specialisation",
  "/cells/organisation",
  "/investigations/prepared-slides",
  "/living/evidence",
  "/classify/purpose",
  "/classify/compare",
  "/classify/keys",
  "/classify/taxonomy",
  "/dossier",
  "/habitat/investigate",
] as const satisfies readonly ExposedRoute["path"][];

export function isExposedPath(
  pathname: string,
): pathname is ExposedRoute["path"] {
  return exposedRoutes.some((route) => route.path === pathname);
}

export function routeFor(pathname: string): ExposedRoute | undefined {
  return exposedRoutes.find((route) => route.path === pathname);
}
