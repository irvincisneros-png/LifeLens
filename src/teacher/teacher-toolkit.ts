export type TeacherAssignmentId =
  | "microscope-investigate"
  | "habitat-report"
  | "cell-processes"
  | "taxonomy-names"
  | "prepared-slides"
  | "dossier-synthesis";

export type TeacherAssignment = Readonly<{
  id: TeacherAssignmentId;
  label: string;
  outcomeCodes: readonly string[];
  activityPath: string;
  activityLabel: string;
  misconceptionPrompt: string;
  suggestedQuestion: string;
  sheetTitle: string;
  sheetPurpose: string;
  sheetSections: readonly string[];
  caution: string;
}>;

/**
 * These presets carry only a selected activity and teaching prompt. They do
 * not encode learners, answers, dates, marks or permissions.
 */
export const teacherAssignments: readonly TeacherAssignment[] = [
  {
    id: "microscope-investigate",
    label: "Microscope investigation",
    outcomeCodes: ["3.2.5", "3.2.7"],
    activityPath: "/microscope#investigate",
    activityLabel: "Microscope: Investigate",
    misconceptionPrompt: "Higher magnification always gives more useful detail.",
    suggestedQuestion: "Which visible observation and model limit support that conclusion?",
    sheetTitle: "Microscope investigation sheet",
    sheetPurpose: "Plan a bounded image-based observation before a teacher-supervised practical.",
    sheetSections: ["Question and aim", "Variables or comparison conditions", "Observable features and uncertainty", "Evidence-based conclusion", "Model/practical limitation"],
    caution: "The virtual microscope supports image evidence; it does not verify a real practical or replace supervision.",
  },
  {
    id: "habitat-report",
    label: "Lake Illawarra report",
    outcomeCodes: ["3.1.5"],
    activityPath: "/habitat/investigate#explain",
    activityLabel: "Habitat: Explain report",
    misconceptionPrompt: "An organism changes because it needs to.",
    suggestedQuestion: "What observed inherited feature can help under which stated condition, and what cannot this snapshot establish?",
    sheetTitle: "Lake Illawarra adaptation report sheet",
    sheetPurpose: "Structure a cautious report from the route's declared virtual observations.",
    sheetSections: ["Observation point and method", "Conditions and observations", "Feature–condition claim", "Reasoning", "Limitation and improvement"],
    caution: "This local virtual survey does not replace fieldwork, local risk assessment or teacher supervision.",
  },
  {
    id: "cell-processes",
    label: "Cellular processes",
    outcomeCodes: ["3.2.6"],
    activityPath: "/cells/processes#investigate",
    activityLabel: "Cellular processes: Investigate",
    misconceptionPrompt: "Plants do not respire, or mitochondria create energy.",
    suggestedQuestion: "How do matter inputs, outputs and energy transfer differ between the two process models?",
    sheetTitle: "Cellular processes comparison sheet",
    sheetPurpose: "Compare the route's linked chloroplast and mitochondrion teaching models.",
    sheetSections: ["Process and location", "Matter inputs", "Matter outputs", "Energy transfer", "Model limitation"],
    caution: "The route is a conceptual overview, not a scale model or a complete biochemical pathway.",
  },
  {
    id: "taxonomy-names",
    label: "Taxonomy and names",
    outcomeCodes: ["3.1.3"],
    activityPath: "/classify/taxonomy#explore",
    activityLabel: "Taxonomy: Explore",
    misconceptionPrompt: "The specific epithet alone is a complete species name.",
    suggestedQuestion: "Which two words form a binomial, and which source snapshot supports the selected path?",
    sheetTitle: "Taxonomy path and binomial sheet",
    sheetPurpose: "Record a seven-rank path and explain the formatting convention using the fixed source snapshot.",
    sheetSections: ["Kingdom to species path", "Genus and specific epithet", "Binomial formatting", "Source snapshot", "Revision/limitation note"],
    caution: "Taxonomic names and arrangements can change; this activity uses its stated dated teaching snapshot.",
  },
  {
    id: "prepared-slides",
    label: "Prepared-slide practical",
    outcomeCodes: ["3.2.11"],
    activityPath: "/investigations/prepared-slides",
    activityLabel: "Prepared slides practical record",
    misconceptionPrompt: "Completing a browser record proves that a practical occurred.",
    suggestedQuestion: "Which observation was made from the physical prepared slide, and what needs teacher review?",
    sheetTitle: "Prepared-slide comparison sheet",
    sheetPurpose: "Prepare a teacher-supervised practical record with no claim of automatic verification.",
    sheetSections: ["Teacher-approved method and safety", "Slide observations", "Structured drawing or non-visual equivalent", "Comparison", "Limitation and teacher review"],
    caution: "Only a teacher can confirm supervision, local procedure and physical observation.",
  },
  {
    id: "dossier-synthesis",
    label: "Kangaroo dossier synthesis",
    outcomeCodes: ["3.3.1"],
    activityPath: "/dossier#explain",
    activityLabel: "Kangaroo dossier: Explain",
    misconceptionPrompt: "A fact list or movement alone proves all characteristics of living things.",
    suggestedQuestion: "Which source supports each characteristic, and where must the explanation remain cautious?",
    sheetTitle: "Organism dossier synthesis sheet",
    sheetPurpose: "Plan a fixed-source organism explanation without generating sources or claiming review completion.",
    sheetSections: ["Common and scientific name", "Classification evidence", "Living characteristics", "Cell-level connection", "Bibliography and limitation"],
    caution: "The dossier remains source-scoped and teacher-review-required while human content review is pending.",
  },
] as const;

export const defaultTeacherAssignmentId: TeacherAssignmentId =
  "microscope-investigate";

export function isTeacherAssignment(
  value: string | undefined,
): value is TeacherAssignmentId {
  return teacherAssignments.some((assignment) => assignment.id === value);
}

export function teacherAssignmentFor(id: TeacherAssignmentId): TeacherAssignment {
  return (
    teacherAssignments.find((assignment) => assignment.id === id) ??
    teacherAssignments[0]!
  );
}

/** Clears only this app's browser keys and rolls back a failed storage write. */
export function resetAllLifeLensBrowserData(storage: Storage): void {
  const keys = Array.from({ length: storage.length }, (_, index) =>
    storage.key(index),
  ).filter((key): key is string => key?.startsWith("lifelens:") ?? false);
  const snapshot = keys.map((key) => [key, storage.getItem(key)] as const);
  try {
    keys.forEach((key) => storage.removeItem(key));
  } catch (error) {
    snapshot.forEach(([key, value]) => {
      if (value !== null) storage.setItem(key, value);
    });
    throw error;
  }
}
