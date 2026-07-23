export type ReleasedOutcomeCode =
  | "3.1.1"
  | "3.1.2"
  | "3.1.3"
  | "3.1.4"
  | "3.1.5"
  | "3.1.6"
  | "3.2.1"
  | "3.2.2"
  | "3.2.3"
  | "3.2.4"
  | "3.2.5"
  | "3.2.6"
  | "3.2.7"
  | "3.2.8"
  | "3.2.9"
  | "3.2.10"
  | "3.2.11"
  | "3.3.1";

export type OutcomeCategory = "Living world" | "Cells" | "Microscopy";

export type ReleasedOutcome = Readonly<{
  code: ReleasedOutcomeCode;
  slug: string;
  title: string;
  focus: string;
  category: OutcomeCategory;
  gameTitle: string;
  gameSummary: string;
  playPath: `/play/${string}`;
  deepPath: string;
  deepLabel: string;
  duration: "2–3 min" | "3–4 min" | "4–5 min";
  availability: "released" | "teacher review required";
  boundary: string;
}>;

const outcome = (
  value: Omit<ReleasedOutcome, "slug" | "playPath">,
): ReleasedOutcome => {
  const slug = value.code.replaceAll(".", "-");
  return { ...value, slug, playPath: `/play/${slug}` };
};

/**
 * Public student play catalogue. The deliberately deferred 3.1.7 outcome is
 * absent: it may be added only after authorised sources, permission and the
 * required cultural review exist.
 */
export const releasedOutcomeCatalogue = [
  outcome({ code: "3.1.1", title: "Describe the characteristics of living things", focus: "Use MRS GREN to recognise seven shared life processes across plants, animals, fungi and microorganisms.", category: "Living world", gameTitle: "MRS GREN: Signs of Life", gameSummary: "Manipulate seven animated organism scenes and power every letter in MRS GREN.", deepPath: "/living/evidence", deepLabel: "Explore the sourced evidence investigation", duration: "3–4 min", availability: "released", boundary: "MRS GREN describes shared life processes; not every process is visible in every organism at every moment." }),
  outcome({ code: "3.1.2", title: "Discuss the role and importance of classification in ordering and organising the diversity of life on Earth", focus: "Learn how stated, observable criteria can organise the same collection in several useful ways before applying the idea to familiar living things.", category: "Living world", gameTitle: "Sort It Out: Classification Challenge", gameSummary: "Sort candy by stated rules, discover several ways to group buttons, then apply size, shape, habitat and food criteria to familiar living things.", deepPath: "/classify/purpose", deepLabel: "Explore why classification matters", duration: "4–5 min", availability: "released", boundary: "The activity teaches the purpose and process of classification without requiring formal biological groups; every organism decision uses a supplied everyday fact." }),
  outcome({ code: "3.1.3", title: "Classify species using scientific conventions from the binomial system of classification, including kingdom, phylum, class, order, family, genus and species", focus: "Build the seven nested ranks and finish with a correctly formed two-word scientific name.", category: "Living world", gameTitle: "Taxonomy Lens: Kangaroo ID", gameSummary: "Nest seven ranks, trace a sourced kangaroo path and forge its correctly formed binomial name.", deepPath: "/classify/taxonomy", deepLabel: "Explore the audited taxonomy activity", duration: "4–5 min", availability: "released", boundary: "The dated teaching snapshot omits intermediate ranks and may change as taxonomy is revised." }),
  outcome({ code: "3.1.4", title: "Conduct an investigation to observe and identify the similarities and differences of structural features within and between groups of organisms", focus: "Record what a structural model shows, keep uncertainty visible and compare within and between groups.", category: "Living world", gameTitle: "Feature Detective", gameSummary: "Scan organism models and build a comparison from observations rather than guesses.", deepPath: "/classify/compare", deepLabel: "Explore the full structural investigation", duration: "4–5 min", availability: "released", boundary: "Teaching schematics are not scale drawings or complete group definitions; not visible does not mean absent." }),
  outcome({ code: "3.1.5", title: "Investigate how organisms in an Australian habitat are adapted to their environment and document findings in a written scientific report", focus: "Connect inherited structures with stated Australian conditions using supported mechanisms and retain the Lake Illawarra evidence boundary.", category: "Living world", gameTitle: "Estuary Adaptation Rescue", gameSummary: "Build defensible feature-to-condition routes and stop when a habitat record cannot support a mechanism.", deepPath: "/habitat/investigate", deepLabel: "Explore the full Lake Illawarra investigation", duration: "4–5 min", availability: "released", boundary: "This teaching simulation neither proves field presence nor replaces fieldwork or the outcome's written report." }),
  outcome({ code: "3.1.6", title: "Interpret dichotomous keys to identify organisms surveyed in an Australian habitat", focus: "Follow one observable, mutually exclusive choice at a time to identify an organism in a declared set.", category: "Living world", gameTitle: "Branching Trail", gameSummary: "Guide mystery animals through a two-choice trail and repair a wrong turn.", deepPath: "/classify/keys", deepLabel: "Explore and build dichotomous keys", duration: "2–3 min", availability: "released", boundary: "The key identifies only organisms in its declared teaching set and never relies on subjective or unseen features." }),
  outcome({ code: "3.2.1", title: "Outline cell theory", focus: "See living things as cellular, cells as the basic unit, and new cells arising from existing cells.", category: "Cells", gameTitle: "Cell Theory Voyage", gameSummary: "Zoom from organism to cell, then repair tissue through cell division.", deepPath: "/cells/theory-scale", deepLabel: "Explore cell theory and scale", duration: "3–4 min", availability: "released", boundary: "The scale journey is a simplified order model, not a measurement or complete history of cell theory." }),
  outcome({ code: "3.2.2", title: "Identify which cell structures and organelles are common in plant and animal cells", focus: "Install shared structures in both selected models and plant-model structures only where supported.", category: "Cells", gameTitle: "Cell Docking Bay", gameSummary: "Dock structure modules into selected plant and animal cell models.", deepPath: "/cells/compare", deepLabel: "Explore plant and animal cell models", duration: "3–4 min", availability: "released", boundary: "The selected models do not claim every structure is visible or occurs identically in every cell." }),
  outcome({ code: "3.2.3", title: "Describe the functions of the cell membrane, cytoplasm, nucleus containing DNA, mitochondria and chloroplasts", focus: "Operate five cell structures and observe the bounded function each contributes.", category: "Cells", gameTitle: "Organelle Operations", gameSummary: "Respond to cell events by activating the structure that performs the needed function.", deepPath: "/cells/organelles", deepLabel: "Explore organelle functions", duration: "3–4 min", availability: "released", boundary: "These are introductory function models: nuclei are not brains and mitochondria transfer rather than create energy." }),
  outcome({ code: "3.2.4", title: "Compare the structure of plant and animal cells to identify similarities and differences", focus: "Build a supported comparison that survives a change of selected cell model.", category: "Cells", gameTitle: "Same, Different, Maybe", gameSummary: "Place structure tokens into a live plant–animal comparison, then test another pair.", deepPath: "/cells/compare", deepLabel: "Explore the full cell comparison", duration: "3–4 min", availability: "released", boundary: "Shape stereotypes and selected diagrams do not establish universal cell structure or microscope visibility." }),
  outcome({ code: "3.2.5", title: "Conduct an investigation to observe and record the similarities and differences between different cells, including fungi, bacteria, plant and animal cells, using microscopes and/or images obtained from microscopes", focus: "Choose useful microscope settings, centre and focus authentic evidence, then compare only visible features.", category: "Microscopy", gameTitle: "Microscope Mission", gameSummary: "Collect four specimen passports, match their visible patterns and build one supported comparison bridge.", deepPath: "/microscope", deepLabel: "Open the full virtual microscope", duration: "4–5 min", availability: "released", boundary: "The instrument is an instructional model; source images, calibration and preparation labels remain authoritative." }),
  outcome({ code: "3.2.6", title: "Identify cellular respiration via mitochondria, and photosynthesis via chloroplasts, as examples of important processes that take place in specialised organelles", focus: "Route matter through chloroplast and mitochondrion models while tracking energy transfer separately.", category: "Cells", gameTitle: "Organelle Energy Exchange", gameSummary: "Keep plant and animal cells supplied by linking photosynthesis and respiration.", deepPath: "/cells/processes", deepLabel: "Explore the linked process models", duration: "3–4 min", availability: "released", boundary: "The model omits biochemical steps, conserves matter and never treats mitochondria as creating energy." }),
  outcome({ code: "3.2.7", title: "Draw single-celled organisms observed under a microscope", focus: "Create an observation-based scientific outline with supported labels and scale or magnification.", category: "Microscopy", gameTitle: "Scientific Sketch Sprint", gameSummary: "Build a clean evidence-based sketch from an authentic single-celled source image.", deepPath: "/microscope/drawing", deepLabel: "Open the full scientific drawing tool", duration: "4–5 min", availability: "released", boundary: "The game uses authentic reviewed evidence and never rewards decorative shading or invented organelles." }),
  outcome({ code: "3.2.8", title: "Describe the role of specialised cells in multicellular organisms and explain why they are needed", focus: "Coordinate different specialised cells so a multicellular organism can perform many jobs.", category: "Cells", gameTitle: "Cell Team Rescue", gameSummary: "Deploy six specialised cells to restore the jobs of a plant and an animal.", deepPath: "/cells/specialisation", deepLabel: "Explore specialised cells", duration: "3–4 min", availability: "released", boundary: "Specialised does not mean universally better, and no single cell performs every organism function." }),
  outcome({ code: "3.2.9", title: "Represent the arrangement of specialised cells in tissues and in organs", focus: "Assemble a correct cell → tissue → organ → organ system → organism chain.", category: "Cells", gameTitle: "Organisation Builder", gameSummary: "Nest specialised cells into the larger levels of a functioning organism.", deepPath: "/cells/organisation", deepLabel: "Explore cellular organisation", duration: "2–3 min", availability: "released", boundary: "The declared chains are simplified and never treat an organelle as a cell or a tissue as an organ." }),
  outcome({ code: "3.2.10", title: "Examine the relationship between structure and function for a range of specialised cells", focus: "Change a named structural feature and observe how it affects a particular cell function.", category: "Cells", gameTitle: "Shape Lab", gameSummary: "Tune animal and plant cell features until each cell can perform its specialised job.", deepPath: "/cells/specialisation", deepLabel: "Explore structure and function", duration: "4–5 min", availability: "released", boundary: "Each link is case-specific and mechanistic; cells did not acquire a feature simply because they needed it." }),
  outcome({ code: "3.2.11", title: "Conduct a practical investigation to observe and compare prepared slides of specialised cells", focus: "Rehearse safe observation and comparison decisions for a real teacher-supervised practical.", category: "Microscopy", gameTitle: "Real Slide Relay", gameSummary: "Prepare a two-slide comparison workflow before working with the physical microscope.", deepPath: "/investigations/prepared-slides", deepLabel: "Open the teacher-supervised practical companion", duration: "3–4 min", availability: "teacher review required", boundary: "This is rehearsal only: it cannot prove that slides were observed or that a supervised practical occurred." }),
  outcome({ code: "3.3.1", title: "Research an organism to explain its classification and describe how it embodies all the characteristics shared by living things", focus: "Connect appropriately scoped sources to the classification and living characteristics of one audited organism.", category: "Living world", gameTitle: "Kangaroo Evidence Web", gameSummary: "Activate an eastern grey kangaroo evidence web without stretching a source beyond what it supports.", deepPath: "/dossier", deepLabel: "Explore the fixed-source kangaroo dossier", duration: "4–5 min", availability: "teacher review required", boundary: "The fixed-source game supports research skills but does not claim independent research or completed teacher review." }),
] as const satisfies readonly ReleasedOutcome[];

export const releasedOutcomeCodes = releasedOutcomeCatalogue.map((item) => item.code);

export function outcomeBySlug(slug: string): ReleasedOutcome | undefined {
  return releasedOutcomeCatalogue.find((item) => item.slug === slug);
}

export function outcomeByCode(code: string): ReleasedOutcome | undefined {
  return releasedOutcomeCatalogue.find((item) => item.code === code);
}
