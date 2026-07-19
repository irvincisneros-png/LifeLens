export const teacherBoardTopics = [
  "All released topics",
  "Cells",
  "Classification",
  "Organisms",
  "Investigation",
  "Study tools",
] as const;

export type TeacherBoardTopic = (typeof teacherBoardTopics)[number];

export type TeacherRouteBoardEntry = Readonly<{
  path: string;
  controlSuffix: string;
  topic: Exclude<TeacherBoardTopic, "All released topics">;
  label: string;
  learningFocus: string;
  sourceBoundary: string;
  reviewBoundary: string;
}>;

export type TeacherOutcomeCoverage = Readonly<{
  code: string;
  focus: string;
  route: string;
  routeLabel: string;
  availability: "released" | "teacher review required";
}>;

/**
 * The coverage view is deliberately declarative rather than inferred from a
 * learner's browser. It shows what the released product offers, not a class
 * roll, completion rate, grade or teacher approval.
 */
export const teacherOutcomeCoverage: readonly TeacherOutcomeCoverage[] = [
  { code: "3.1.1", focus: "Characteristics of living things", route: "/living/evidence", routeLabel: "Evidence for life", availability: "released" },
  { code: "3.1.2", focus: "Purpose of classification", route: "/classify/purpose", routeLabel: "Why classification?", availability: "released" },
  { code: "3.1.3", focus: "Taxonomy and binomial names", route: "/classify/taxonomy", routeLabel: "Taxonomy", availability: "released" },
  { code: "3.1.4", focus: "Structural feature comparison", route: "/classify/compare", routeLabel: "Feature comparison", availability: "released" },
  { code: "3.1.5", focus: "Australian habitat adaptation report", route: "/habitat/investigate", routeLabel: "Lake Illawarra habitat", availability: "released" },
  { code: "3.1.6", focus: "Dichotomous key interpretation", route: "/classify/keys", routeLabel: "Dichotomous keys", availability: "released" },
  { code: "3.2.1", focus: "Cell theory", route: "/cells/theory-scale", routeLabel: "Cell theory and scale", availability: "released" },
  { code: "3.2.2", focus: "Common cell structures", route: "/cells/compare", routeLabel: "Plant and animal cells", availability: "released" },
  { code: "3.2.3", focus: "Organelle functions", route: "/cells/organelles", routeLabel: "Organelle functions", availability: "released" },
  { code: "3.2.4", focus: "Plant–animal cell comparison", route: "/cells/compare", routeLabel: "Plant and animal cells", availability: "released" },
  { code: "3.2.5", focus: "Microscope/image investigation", route: "/microscope", routeLabel: "Virtual microscope", availability: "released" },
  { code: "3.2.6", focus: "Photosynthesis and respiration", route: "/cells/processes", routeLabel: "Cellular processes", availability: "released" },
  { code: "3.2.7", focus: "Scientific drawing", route: "/microscope/drawing", routeLabel: "Scientific drawing", availability: "released" },
  { code: "3.2.8", focus: "Specialised cell functions", route: "/cells/specialisation", routeLabel: "Specialised cells", availability: "released" },
  { code: "3.2.9", focus: "Cells in tissues and organs", route: "/cells/organisation", routeLabel: "Cellular organisation", availability: "released" },
  { code: "3.2.10", focus: "Specialised cell structure–function", route: "/cells/specialisation", routeLabel: "Specialised cells", availability: "released" },
  { code: "3.2.11", focus: "Prepared-slide practical", route: "/investigations/prepared-slides", routeLabel: "Prepared slides", availability: "teacher review required" },
  { code: "3.3.1", focus: "Organism research dossier", route: "/dossier", routeLabel: "Eastern grey kangaroo dossier", availability: "teacher review required" },
] as const;

/**
 * This is a route-launch board, not a teacher dashboard. Its entries are
 * deliberately static: it never reads local student records or manufactures
 * a cross-module teaching claim from those records.
 */
export const teacherRouteBoardEntries = [
  {
    path: "/microscope",
    controlSuffix: "microscope",
    topic: "Investigation",
    label: "Virtual microscope",
    learningFocus:
      "Operate the bounded microscope model and inspect its evidence, safety and model limits.",
    sourceBoundary:
      "Use the route's local provenance register, calibration notes and model limitations.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/microscope/drawing",
    controlSuffix: "microscope-drawing",
    topic: "Investigation",
    label: "Scientific drawing",
    learningFocus:
      "Create a scientific drawing or its structured non-visual equivalent from the selected source image.",
    sourceBoundary:
      "Use the source and limitation card on the activity; it does not replace teacher-selected practical conventions.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/investigations/prepared-slides",
    controlSuffix: "investigations-prepared-slides",
    topic: "Investigation",
    label: "Prepared slides",
    learningFocus:
      "Use a record scaffold alongside a real teacher-supervised prepared-slide practical.",
    sourceBoundary:
      "The local record is a scaffold for a teacher-provided procedure, not a practical protocol.",
    reviewBoundary:
      "It remains teacher-review-only and cannot attest that a practical was completed.",
  },
  {
    path: "/cells/theory-scale",
    controlSuffix: "cells-theory-scale",
    topic: "Cells",
    label: "Cell theory and scale",
    learningFocus:
      "Order a bounded scale model and explain the declared cell-theory statements.",
    sourceBoundary:
      "Use the source cards and model limits on the activity before extending an explanation.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/cells/compare",
    controlSuffix: "cells-compare",
    topic: "Cells",
    label: "Plant and animal cells",
    learningFocus:
      "Compare selected plant and animal cell models without treating them as complete specimens.",
    sourceBoundary:
      "The route states the selected structures and its comparison limitations.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/cells/organelles",
    controlSuffix: "cells-organelles",
    topic: "Cells",
    label: "Organelle functions",
    learningFocus:
      "Match five declared structures with bounded functions and correct a flawed model.",
    sourceBoundary:
      "Use only the source-linked functions and feedback supplied on the route.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/cells/processes",
    controlSuffix: "cells-processes",
    topic: "Cells",
    label: "Photosynthesis and respiration",
    learningFocus: "Trace matter and energy through linked process models.",
    sourceBoundary:
      "The route supplies the allowed process statements and explicit model limitations.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/cells/specialisation",
    controlSuffix: "cells-specialisation",
    topic: "Cells",
    label: "Specialised cells",
    learningFocus:
      "Link declared cell features to their functions using careful causal language.",
    sourceBoundary:
      "Use the route's declared feature/function cases rather than generalising beyond them.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/cells/organisation",
    controlSuffix: "cells-organisation",
    topic: "Cells",
    label: "Cellular organisation",
    learningFocus:
      "Build declared cell-to-organism hierarchy chains for selected examples.",
    sourceBoundary:
      "The route limits each chain to its stated human or flowering-plant example.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/classify/purpose",
    controlSuffix: "classify-purpose",
    topic: "Classification",
    label: "Why classification?",
    learningFocus:
      "Explain why a shared, evidence-based classification system helps organise a small collection.",
    sourceBoundary:
      "This is a bounded teaching collection; it does not reconstruct phylogeny.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/classify/compare",
    controlSuffix: "classify-compare",
    topic: "Classification",
    label: "Feature comparison",
    learningFocus:
      "Compare observed structural features within and between teaching groups.",
    sourceBoundary:
      "Curated visible features are not a complete evolutionary analysis.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/classify/keys",
    controlSuffix: "classify-keys",
    topic: "Classification",
    label: "Dichotomous keys",
    learningFocus:
      "Interpret and build a validated key for a finite teaching set.",
    sourceBoundary:
      "Only the declared specimens and observable features belong to this key.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/classify/taxonomy",
    controlSuffix: "classify-taxonomy",
    topic: "Classification",
    label: "Taxonomy",
    learningFocus:
      "Trace a seven-rank path and construct a correctly formatted binomial name.",
    sourceBoundary:
      "The route uses a dated Australian Faunal Directory teaching snapshot.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/living/evidence",
    controlSuffix: "living-evidence",
    topic: "Organisms",
    label: "Evidence for life",
    learningFocus:
      "Evaluate a bounded set of qualified cases and construct a non-virus CER.",
    sourceBoundary:
      "The route supplies claim-level sources and keeps the virus boundary out of CER evidence.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/habitat/investigate",
    controlSuffix: "habitat-investigate",
    topic: "Organisms",
    label: "Lake Illawarra habitat",
    learningFocus:
      "Build a source-linked observation record and cautious adaptation report.",
    sourceBoundary:
      "The route is limited to its named Lake Illawarra virtual observation points and text evidence.",
    reviewBoundary:
      "Science, accessibility and classroom-flow review remain pending.",
  },
  {
    path: "/dossier",
    controlSuffix: "dossier",
    topic: "Organisms",
    label: "Eastern grey kangaroo dossier",
    learningFocus:
      "Build one fixed-source organism dossier for Macropus giganteus.",
    sourceBoundary:
      "Use only the fixed provenance cards and stated synthesis boundaries on the route.",
    reviewBoundary:
      "The dossier remains teacher-review-only while human science/content review is pending.",
  },
  {
    path: "/practice",
    controlSuffix: "practice",
    topic: "Study tools",
    label: "Local practice",
    learningFocus:
      "Use fixed local questions for implemented automated-practice outcomes.",
    sourceBoundary:
      "The bank excludes deferred, drawing, practical and teacher-review-only outcomes.",
    reviewBoundary:
      "Attempts are local guidance only, never Progress evidence, mastery or a grade.",
  },
  {
    path: "/mastery",
    controlSuffix: "mastery",
    topic: "Study tools",
    label: "Local mastery challenge",
    learningFocus:
      "Use fixed validated templates spanning non-visual diagram, data, variable, explanation and application representations.",
    sourceBoundary:
      "Every template pins a released source route; 3.1.7 is absent and route-specific review boundaries remain in force.",
    reviewBoundary:
      "Results remain local to the tab and are never authenticated mastery, a grade, teacher verification or Progress evidence.",
  },
  {
    path: "/explore",
    controlSuffix: "explore",
    topic: "Study tools",
    label: "Explore and glossary",
    learningFocus:
      "Find released activities and short source-scoped definitions.",
    sourceBoundary:
      "Definitions name a registered source, version and locator on that route.",
    reviewBoundary:
      "It does not add evidence or substitute for deferred cultural-classification content.",
  },
] as const satisfies readonly TeacherRouteBoardEntry[];

export function teacherRouteBoardEntriesFor(
  topic: TeacherBoardTopic | string,
): readonly TeacherRouteBoardEntry[] {
  if (topic === "All released topics") return teacherRouteBoardEntries;
  if (!teacherBoardTopics.includes(topic as TeacherBoardTopic)) return [];
  return teacherRouteBoardEntries.filter((entry) => entry.topic === topic);
}
