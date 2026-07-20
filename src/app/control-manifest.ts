import { INTERPRETER_KEY } from "@/src/science/classification/key-engine";
import { LIVING_CASES } from "@/src/science/living/evidence-engine";
import { CELL_STRUCTURES } from "@/src/science/cells/compare-engine";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { CELL_PROCESSES } from "@/src/science/cells/processes-engine";
import { MODEL_STRUCTURE_DETAILS } from "@/src/science/cells/model-explorer";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import { exposedRoutes } from "@/src/app/route-manifest";
import { teacherRouteBoardEntries } from "@/src/teacher/released-route-board";
import { teacherAssignments } from "@/src/teacher/teacher-toolkit";
import { releasedOutcomeCatalogue } from "@/src/outcomes/catalogue";

export type ControlManifestEntry = Readonly<{
  controlId: string;
  familyId: string;
  route:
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
    | "/teacher"
    | "shell";
  accessibleName: string;
  effect: string;
  handler: string;
  keyboard: string;
  browserTest: string;
  nonVisualPath: true;
  conditional?:
    | "small-screen"
    | "install-supported"
    | "update-waiting"
    | "failure-state"
    | "calibrated-slide";
}>;

export const exposedControls = [
  {
    controlId: "SHELL-SKIP",
    familyId: "SHELL-SKIP",
    route: "shell",
    accessibleName: "Skip to main content",
    effect: "Focuses the main route content.",
    handler: "native-anchor",
    keyboard: "First Tab, then Enter",
    browserTest: "shell.spec.ts:skip-link",
    nonVisualPath: true,
  },
  {
    controlId: "SHELL-HOME",
    familyId: "SHELL-HOME",
    route: "shell",
    accessibleName: "LifeLens home",
    effect: "Navigates to the learning map.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "routes.spec.ts:home-link",
    nonVisualPath: true,
  },
  {
    controlId: "CONTEXT-LINK:registered",
    familyId: "CONTEXT-LINK",
    route: "shell",
    accessibleName: "Contextual released-route link",
    effect: "Navigates to the explicitly named released route or registered local policy section.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "control-inventory.spec.ts:inverse tagged interactive sweep",
    nonVisualPath: true,
  },
  ...exposedRoutes
    .filter((route) => route.navigation)
    .map((route) => ({
      controlId: `SHELL-NAV:${route.path === "/" ? "home" : route.path.slice(1)}`,
      familyId: "SHELL-NAV",
      route: "shell" as const,
      accessibleName: route.label,
      effect: `Navigates to the released ${route.label} route.`,
      handler: "native-link",
      keyboard: "Tab, then Enter",
      browserTest: "routes.spec.ts:primary-navigation",
      nonVisualPath: true as const,
    })),
  {
    controlId: "SHELL-MENU",
    familyId: "SHELL-MENU",
    route: "shell",
    accessibleName: "Open navigation",
    effect:
      "Opens or closes small-screen navigation and restores trigger focus on Escape.",
    handler: "menu-toggle",
    keyboard: "Enter or Space; Escape closes",
    browserTest: "shell.spec.ts:small-screen-menu",
    nonVisualPath: true,
    conditional: "small-screen",
  },
  ...(["Sources", "Limitations", "Accessibility", "Privacy"] as const).map(
    (label) => ({
      controlId: `SHELL-ABOUT-TABS:${label.toLowerCase()}`,
      familyId: "SHELL-ABOUT-TABS",
      route: "/about" as const,
      accessibleName: label,
      effect: `Moves to and focuses the ${label} section.`,
      handler: "native-anchor",
      keyboard: "Tab, then Enter",
      browserTest: "routes.spec.ts:about-anchors",
      nonVisualPath: true as const,
    }),
  ),
  {
    controlId: "PREF-MOTION",
    familyId: "PREF-MOTION",
    route: "shell",
    accessibleName: "Reduce motion",
    effect:
      "Uses reduced-motion presentation without changing content or results.",
    handler: "preference-checkbox",
    keyboard: "Tab, then Space",
    browserTest: "preferences.spec.ts:reduced-motion",
    nonVisualPath: true,
  },
  {
    controlId: "PREF-GRAPHICS",
    familyId: "PREF-GRAPHICS",
    route: "shell",
    accessibleName: "Use low graphics",
    effect: "Uses a simpler presentation without changing content or results.",
    handler: "preference-checkbox",
    keyboard: "Tab, then Space",
    browserTest: "preferences.spec.ts:low-graphics",
    nonVisualPath: true,
  },
  {
    controlId: "PREF-TEXT",
    familyId: "PREF-TEXT",
    route: "shell",
    accessibleName: "Text size",
    effect: "Selects default or large reading text.",
    handler: "preference-select",
    keyboard: "Native select keys",
    browserTest: "preferences.spec.ts:text-size",
    nonVisualPath: true,
  },
  {
    controlId: "PWA-INSTALL",
    familyId: "PWA-INSTALL",
    route: "shell",
    accessibleName: "Install LifeLens",
    effect: "Shows the supported browser install prompt.",
    handler: "install-prompt",
    keyboard: "Tab, then Enter or Space",
    browserTest: "offline.spec.ts:install-prompt",
    nonVisualPath: true,
    conditional: "install-supported",
  },
  {
    controlId: "PWA-UPDATE",
    familyId: "PWA-UPDATE",
    route: "shell",
    accessibleName: "Update LifeLens",
    effect: "Confirms and applies a waiting version after local state is safe.",
    handler: "update-dialog",
    keyboard: "Tab, Enter or Space; Escape cancels",
    browserTest: "offline.spec.ts:update-confirmation",
    nonVisualPath: true,
    conditional: "update-waiting",
  },
  {
    controlId: "PWA-UPDATE-APPLY",
    familyId: "PWA-UPDATE-APPLY",
    route: "shell",
    accessibleName: "Apply update",
    effect:
      "Posts SKIP_WAITING to the waiting service worker, then reloads only after controller change.",
    handler: "waiting-service-worker-apply",
    keyboard: "Tab, then Enter or Space",
    browserTest: "offline.spec.ts:update-confirmation",
    nonVisualPath: true,
    conditional: "update-waiting",
  },
  {
    controlId: "PWA-UPDATE-POSTPONE",
    familyId: "PWA-UPDATE-POSTPONE",
    route: "shell",
    accessibleName: "Not now",
    effect: "Closes the update confirmation and restores focus to Update LifeLens.",
    handler: "native-dialog-submit",
    keyboard: "Tab, then Enter or Space; Escape also postpones",
    browserTest: "offline.spec.ts:update-confirmation",
    nonVisualPath: true,
    conditional: "update-waiting",
  },
  {
    controlId: "ROUTE-ERROR-FIXTURE",
    familyId: "ROUTE-ERROR-FIXTURE",
    route: "/",
    accessibleName: "Query-only recoverable route error fixture",
    effect:
      "Throws only when ?fixture=route-error is explicitly requested so the production error boundary can be verified.",
    handler: "route-failure-test-seam",
    keyboard: "Not exposed in navigation; remove the query parameter to reset",
    browserTest: "routes.spec.ts:recoverable route error",
    nonVisualPath: true,
    conditional: "failure-state",
  },
  {
    controlId: "ERROR-RETRY",
    familyId: "ERROR-RETRY",
    route: "shell",
    accessibleName: "Try again",
    effect: "Retries a recoverable route render.",
    handler: "error-boundary-reset",
    keyboard: "Tab, then Enter or Space",
    browserTest: "routes.spec.ts:recoverable-error",
    nonVisualPath: true,
    conditional: "failure-state",
  },
  {
    controlId: "OFFLINE-RETRY",
    familyId: "OFFLINE-RETRY",
    route: "shell",
    accessibleName: "Retry offline setup",
    effect:
      "Retries service-worker registration and required-cache verification.",
    handler: "service-worker-retry",
    keyboard: "Tab, then Enter or Space",
    browserTest: "offline.spec.ts:registration-failure",
    nonVisualPath: true,
    conditional: "failure-state",
  },
  {
    controlId: "MIC-EVIDENCE-SUMMARY",
    familyId: "MIC-EVIDENCE-SUMMARY",
    route: "/microscope",
    accessibleName: "Copyable evidence summary",
    effect: "Presents the current anonymous evidence summary as read-only selectable text.",
    handler: "read-only-textarea",
    keyboard: "Tab, then native text selection and copy keys",
    browserTest: "control-inventory.spec.ts:inverse tagged interactive sweep",
    nonVisualPath: true,
  },
  ...microscopeControlEntries(),
  ...drawingControlEntries(),
  ...teacherControlEntries(),
  ...teacherBoardControlEntries(),
  ...teacherToolkitControlEntries(),
  ...outcomeGameControlEntries(),
  ...classificationPurposeControlEntries(),
  ...classificationCompareControlEntries(),
  ...classificationKeyControlEntries(),
  ...classificationTaxonomyControlEntries(),
  ...dossierControlEntries(),
  ...livingEvidenceControlEntries(),
  ...habitatControlEntries(),
  ...cellTheoryControlEntries(),
  ...cellCompareControlEntries(),
  ...cellModelExplorerControlEntries(),
  ...cellOrganellesControlEntries(),
  ...cellProcessesControlEntries(),
  ...processModelControlEntries(),
  ...cellSpecialisationControlEntries(),
  ...cellOrganisationControlEntries(),
  ...organisationExplorerControlEntries(),
  ...preparedSlidesControlEntries(),
  ...practiceControlEntries(),
  ...masteryControlEntries(),
  ...exploreControlEntries(),
  ...progressControlEntries(),
  {
    controlId: "EXPLORE-OPEN:home",
    familyId: "EXPLORE-OPEN",
    route: "/",
    accessibleName: "Browse released science ideas",
    effect:
      "Navigates to the bounded released-route index and source-scoped glossary.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "explore.spec.ts:home explore link",
    nonVisualPath: true,
  },
  {
    controlId: "PRACTICE-OPEN:home",
    familyId: "PRACTICE-OPEN",
    route: "/",
    accessibleName: "Open local practice",
    effect:
      "Navigates to the released local-practice route without creating Progress evidence.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "practice.spec.ts:home practice link",
    nonVisualPath: true,
  },
  {
    controlId: "MASTER-OPEN:home",
    familyId: "MASTER-OPEN",
    route: "/",
    accessibleName: "Open mastery challenge",
    effect: "Navigates to the fixed local-only Mastery Challenge.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "mastery.spec.ts:home navigation",
    nonVisualPath: true,
  },
  {
    controlId: "CLS-PURPOSE-OPEN:home",
    familyId: "CLS-PURPOSE-OPEN",
    route: "/",
    accessibleName: "Open classification activity",
    effect: "Navigates to the completed purpose-of-classification route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "classification-purpose.spec.ts:purpose route controls",
    nonVisualPath: true,
  },
  {
    controlId: "KEY-OPEN:home",
    familyId: "KEY-OPEN",
    route: "/",
    accessibleName: "Open dichotomous keys",
    effect: "Navigates to the completed bounded dichotomous-key route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "classification-keys.spec.ts:key route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CLS-COMPARE-OPEN:home",
    familyId: "CLS-COMPARE-OPEN",
    route: "/",
    accessibleName: "Open feature comparison",
    effect: "Navigates to the completed structural-feature comparison route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "classification-compare.spec.ts:comparison route controls",
    nonVisualPath: true,
  },
  {
    controlId: "TAXONOMY-OPEN:home",
    familyId: "TAXONOMY-OPEN",
    route: "/",
    accessibleName: "Open taxonomy activity",
    effect:
      "Navigates to the implemented sourced taxonomy and binomial builder.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "classification-taxonomy.spec.ts:taxonomy route controls",
    nonVisualPath: true,
  },
  {
    controlId: "DOSSIER-OPEN:home",
    familyId: "DOSSIER-OPEN",
    route: "/",
    accessibleName: "Open kangaroo dossier",
    effect: "Navigates to the source-scoped eastern grey kangaroo dossier.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "dossier.spec.ts:route controls",
    nonVisualPath: true,
  },
  {
    controlId: "LIVE-OPEN:home",
    familyId: "LIVE-OPEN",
    route: "/",
    accessibleName: "Open evidence for living things",
    effect:
      "Navigates to the sourced 12-case evidence sorter and CER workspace.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "living-evidence.spec.ts:living route controls",
    nonVisualPath: true,
  },
  {
    controlId: "HAB-OPEN:home",
    familyId: "HAB-OPEN",
    route: "/",
    accessibleName: "Open Lake Illawarra investigation",
    effect:
      "Navigates to the source-linked Lake Illawarra habitat investigation.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "habitat-investigation.spec.ts:habitat route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CELL-OPEN:home",
    familyId: "CELL-OPEN",
    route: "/",
    accessibleName: "Open cell theory activity",
    effect: "Navigates to the completed cell-theory and scale route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-theory-scale.spec.ts:cell theory route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CELL-COMPARE-OPEN:home",
    familyId: "CELL-COMPARE-OPEN",
    route: "/",
    accessibleName: "Open cell comparison",
    effect: "Navigates to the completed sourced plant–animal comparison route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-compare.spec.ts:cell comparison route controls",
    nonVisualPath: true,
  },
  {
    controlId: "ORGANELLES-OPEN:home",
    familyId: "ORGANELLES-OPEN",
    route: "/",
    accessibleName: "Open organelle functions",
    effect: "Navigates to the released organelle-functions route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-organelles.spec.ts:route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CELL-PROCESS-OPEN:home",
    familyId: "CELL-PROCESS-OPEN",
    route: "/",
    accessibleName: "Open cellular processes",
    effect: "Navigates to the linked photosynthesis and respiration models.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-processes.spec.ts:route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CELL-SPEC-OPEN:home",
    familyId: "CELL-SPEC-OPEN",
    route: "/" as const,
    accessibleName: "Open specialised cells",
    effect: "Navigates to the released specialised-cell route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-specialisation.spec.ts:route controls",
    nonVisualPath: true,
  },
  {
    controlId: "CELL-ORG-OPEN:home",
    familyId: "CELL-ORG-OPEN",
    route: "/" as const,
    accessibleName: "Open cellular organisation",
    effect: "Navigates to the released cellular-organisation route.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "cell-organisation.spec.ts:route controls",
    nonVisualPath: true,
  },
  {
    controlId: "PREP-SLIDES-OPEN:home",
    familyId: "PREP-SLIDES-OPEN",
    route: "/" as const,
    accessibleName: "Open prepared-slide record",
    effect: "Navigates to the teacher-review-only prepared-slide record.",
    handler: "native-link",
    keyboard: "Tab, then Enter",
    browserTest: "prepared-slides.spec.ts:route controls",
    nonVisualPath: true,
  },
] as const satisfies readonly ControlManifestEntry[];

function cellProcessesControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "learn",
      "explore",
      "investigate",
      "check",
      "explain",
      "connect",
    ].map((x) => [`CELL-PROCESS-RHYTHM:${x}`, `${x} cellular-process step`]),
    ...CELL_PROCESSES.flatMap((process) =>
      [
        "location",
        "matterInputs",
        "matterOutputs",
        "energyTransfer",
        "plant",
        "animal",
      ].map((field) => [
        `CELL-PROCESS-MAP:${process.id}-${field}`,
        `${process.label} ${field}`,
      ]),
    ),
    ["CELL-PROCESS-MAP:check", "Check process maps"],
    ["CELL-PROCESS-MAP:save", "Save process map"],
    ["CELL-PROCESS-CORRECT:text", "Corrected process explanation"],
    ["CELL-PROCESS-CORRECT:limitation", "Model limitation"],
    ["CELL-PROCESS-CORRECT:check", "Check explanation"],
    ["CELL-PROCESS-CORRECT:save", "Save process explanation"],
    ["CELL-PROCESS-CORRECT:reset", "Reset activity"],
    ["CELL-PROCESS-HELP:prompt", "Show prompt"],
    ["CELL-PROCESS-HELP:hint", "Show hint"],
    ["CELL-PROCESS-HELP:worked", "Show practice-only example"],
  ] as unknown as readonly (readonly [string, string])[];
  return entries.map(([controlId, accessibleName]) => ({
    controlId,
    familyId: controlId.split(":")[0]!,
    route: "/cells/processes" as const,
    accessibleName,
    effect: "Operates the cellular-process activity.",
    handler: "cell-processes-workspace",
    keyboard: "Native link, select, textarea and button keys.",
    browserTest: "cell-processes.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}

function cellOrganellesControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "learn",
      "explore",
      "investigate",
      "check",
      "explain",
      "connect",
    ].map((x) => [`ORGANELLES-RHYTHM:${x}`, `${x} organelles step`]),
    ...ORGANELLES.map((x) => [
      `ORGANELLES-MATCH:${x.id}`,
      `${x.label} function`,
    ]),
    ["ORGANELLES-MATCH:check", "Check matches"],
    ["ORGANELLES-MATCH:save", "Save function map"],
    ["ORGANELLES-CORRECT:text", "Scientific correction"],
    ["ORGANELLES-CORRECT:limitation", "Model limitation"],
    ["ORGANELLES-CORRECT:check", "Check correction"],
    ["ORGANELLES-CORRECT:save", "Save correction"],
    ["ORGANELLES-CORRECT:reset", "Reset activity"],
    ["ORGANELLES-HELP:prompt", "Show prompt"],
    ["ORGANELLES-HELP:hint", "Show hint"],
    ["ORGANELLES-HELP:worked", "Show practice-only example"],
  ] as unknown as readonly (readonly [string, string])[];
  return entries.map(([controlId, accessibleName]) => ({
    controlId,
    familyId: controlId.split(":")[0]!,
    route: "/cells/organelles" as const,
    accessibleName,
    effect: "Operates the organelle function activity.",
    handler: "cell-organelles-workspace",
    keyboard: "Native link, select, textarea and button keys.",
    browserTest: "cell-organelles.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}

function cellTheoryControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...(
      [
        "orient",
        "learn",
        "explore",
        "investigate",
        "check",
        "explain",
        "connect",
      ] as const
    ).map(
      (step) =>
        [
          `CELL-RHYTHM:${step}`,
          "CELL-RHYTHM",
          `${step} cell-theory step`,
          `Moves to the ${step} section.`,
        ] as const,
    ),
    ...(["organism", "tissue", "cell", "mitochondrion"] as const).flatMap(
      (id) =>
        [
          [
            `CELL-SCALE:up-${id}`,
            "CELL-SCALE",
            `Move ${id} earlier`,
            "Moves this declared scale card earlier.",
          ],
          [
            `CELL-SCALE:down-${id}`,
            "CELL-SCALE",
            `Move ${id} later`,
            "Moves this declared scale card later.",
          ],
        ] as const,
    ),
    [
      "CELL-SCALE:check",
      "CELL-SCALE",
      "Check scale order",
      "Validates the declared organism-to-cell ordering.",
    ],
    [
      "CELL-SCALE:save",
      "CELL-SCALE",
      "Save checked scale order",
      "Saves only a valid scale order.",
    ],
    ...(
      [
        "organisms-made-of-cells",
        "cell-basic-unit",
        "cells-from-cells",
        "limitation",
      ] as const
    ).map(
      (id) =>
        [
          `CELL-THEORY:${id}`,
          "CELL-THEORY",
          id.replaceAll("-", " "),
          "Records an independent cell-theory explanation field.",
        ] as const,
    ),
    [
      "CELL-THEORY:check",
      "CELL-THEORY",
      "Check explanation draft",
      "Checks the current explanation and unlocks help by attempts.",
    ],
    [
      "CELL-THEORY:check-explain",
      "CELL-THEORY",
      "Check complete explanation",
      "Checks all three statements and the model limit.",
    ],
    [
      "CELL-THEORY:save",
      "CELL-THEORY",
      "Save checked explanation",
      "Saves only an independent valid explanation.",
    ],
    [
      "CELL-THEORY:reset",
      "CELL-THEORY",
      "Reset explanation",
      "Clears unsaved explanation text and support history.",
    ],
    ...(["prompt", "hint", "worked"] as const).map(
      (tier) =>
        [
          `CELL-HELP:${tier}`,
          "CELL-HELP",
          tier === "worked" ? "Show practice-only example" : `Show ${tier}`,
          `Reveals attempt-gated ${tier} support.`,
        ] as const,
    ),
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/cells/theory-scale" as const,
    handler: "cell-theory-scale-workspace",
    keyboard:
      "Native link, button and textarea keys; scale relationships and results are semantic text.",
    browserTest: "cell-theory-scale.spec.ts:cell theory route controls",
    nonVisualPath: true as const,
  }));
}

function cellCompareControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...(
      [
        "orient",
        "learn",
        "explore",
        "investigate",
        "check",
        "explain",
        "connect",
      ] as const
    ).map(
      (step) =>
        [
          `CELL-COMPARE-RHYTHM:${step}`,
          "CELL-COMPARE-RHYTHM",
          `${step} cell-comparison step`,
          `Moves to the ${step} section.`,
        ] as const,
    ),
    ...CELL_STRUCTURES.map(
      (item) =>
        [
          `CELL-COMPARE:${item.id}`,
          "CELL-COMPARE",
          `${item.label} placement`,
          "Places the structure in both selected models or the selected plant model.",
        ] as const,
    ),
    [
      "CELL-COMPARE:check-structures",
      "CELL-COMPARE",
      "Check structure identification",
      "Validates all declared structure placements.",
    ],
    [
      "CELL-COMPARE:save-structures",
      "CELL-COMPARE",
      "Save structure evidence",
      "Saves outcome 3.2.2 evidence only after validation.",
    ],
    [
      "CELL-COMPARE:check-draft",
      "CELL-COMPARE-HELP",
      "Check comparison draft",
      "Checks the draft and advances attempt-gated help.",
    ],
    [
      "CELL-COMPARE:prompt",
      "CELL-COMPARE-HELP",
      "Show prompt",
      "Reveals first-tier support after one attempt.",
    ],
    [
      "CELL-COMPARE:hint",
      "CELL-COMPARE-HELP",
      "Show hint",
      "Reveals targeted support after two attempts.",
    ],
    [
      "CELL-COMPARE:worked",
      "CELL-COMPARE-HELP",
      "Show practice-only example",
      "Reveals practice-only reasoning after three attempts and locks saving.",
    ],
    [
      "CELL-COMPARE:explanation",
      "CELL-COMPARE-EXPLAIN",
      "Comparison explanation",
      "Records an independently validated comparison.",
    ],
    [
      "CELL-COMPARE:limitation",
      "CELL-COMPARE-EXPLAIN",
      "Model limitation",
      "Records selected-model and visibility limits.",
    ],
    [
      "CELL-COMPARE:check-explanation",
      "CELL-COMPARE-EXPLAIN",
      "Check complete comparison",
      "Validates the comparison and limitation.",
    ],
    [
      "CELL-COMPARE:save-explanation",
      "CELL-COMPARE-EXPLAIN",
      "Save comparison evidence",
      "Saves outcome 3.2.4 evidence only after validation.",
    ],
    [
      "CELL-COMPARE:reset",
      "CELL-COMPARE-EXPLAIN",
      "Reset comparison",
      "Clears unsaved explanation and the worked-example lock.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/cells/compare" as const,
    handler: "cell-compare-workspace",
    keyboard:
      "Native select, textarea, link and button keys; the source catalogue is a semantic table.",
    browserTest: "cell-compare.spec.ts:cell comparison route controls",
    nonVisualPath: true as const,
  }));
}

function cellModelExplorerControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ["CELL-MODEL-VIEW:model", "CELL-MODEL-VIEW", "Cell model"],
    ...(["diagram", "function", "microscope"] as const).map(
      (view) =>
        [
          `CELL-MODEL-VIEW:${view}`,
          "CELL-MODEL-VIEW",
          view === "microscope"
            ? "Microscope-evidence boundary"
            : `${view[0]!.toUpperCase()}${view.slice(1)} view`,
        ] as const,
    ),
    [
      "CELL-MODEL-VIEW:same-scale",
      "CELL-MODEL-VIEW",
      "Keep comparison silhouettes at the same teaching-model scale",
    ],
    ["CELL-MODEL-NAV:rotate-left", "CELL-MODEL-NAV", "Rotate left"],
    ["CELL-MODEL-NAV:rotate-right", "CELL-MODEL-NAV", "Rotate right"],
    ["CELL-MODEL-NAV:zoom-out", "CELL-MODEL-NAV", "Zoom out"],
    ["CELL-MODEL-NAV:zoom-in", "CELL-MODEL-NAV", "Zoom in"],
    ["CELL-MODEL-NAV:explode", "CELL-MODEL-NAV", "Separate structures"],
    ["CELL-MODEL-NAV:reset", "CELL-MODEL-NAV", "Reset cell model"],
    ...Object.entries(MODEL_STRUCTURE_DETAILS).map(
      ([id, detail]) =>
        [`CELL-STRUCTURE:${id}`, "CELL-STRUCTURE", detail.label] as const,
    ),
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect:
      "Changes a labelled teaching-model view while the same data remains in a semantic table.",
    route: "/cells/compare" as const,
    handler: "cell-model-explorer",
    keyboard: "Native select, radio, checkbox and button keys.",
    browserTest: "cell-model-explorer.spec.ts:cell model controls",
    nonVisualPath: true as const,
  }));
}

function processModelControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...CELL_PROCESSES.map(
      (process) =>
        [
          `PROCESS-MODEL:process-${process.id}`,
          "PROCESS-MODEL",
          process.label,
        ] as const,
    ),
    ["PROCESS-MODEL:channel-matter", "PROCESS-MODEL", "Matter"],
    ["PROCESS-MODEL:channel-energy", "PROCESS-MODEL", "Energy transfer"],
    ["PROCESS-MODEL:show-inputs", "PROCESS-MODEL", "Show inputs"],
    ["PROCESS-MODEL:show-outputs", "PROCESS-MODEL", "Show outputs"],
    ["PROCESS-MODEL:reset", "PROCESS-MODEL", "Reset process model"],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect: "Operates the linked matter-and-energy conceptual process model.",
    route: "/cells/processes" as const,
    handler: "process-flow-explorer",
    keyboard: "Native radio and button keys.",
    browserTest: "cell-processes.spec.ts:interactive process model",
    nonVisualPath: true as const,
  }));
}

function organisationExplorerControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ["ORG-EXPLORER:case", "ORG-EXPLORER", "Organisation explorer case"],
    ["ORG-EXPLORER:zoom-in", "ORG-EXPLORER", "Zoom in one level"],
    ["ORG-EXPLORER:zoom-out", "ORG-EXPLORER", "Zoom out one level"],
    ["ORG-EXPLORER:reset", "ORG-EXPLORER", "Reset organisation explorer"],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect:
      "Moves through a declared cell-to-organism teaching chain with an adjacent semantic table.",
    route: "/cells/organisation" as const,
    handler: "organisation-explorer",
    keyboard: "Native select and button keys.",
    browserTest: "cell-organisation.spec.ts:organisation explorer",
    nonVisualPath: true as const,
  }));
}

function livingEvidenceControlEntries(): readonly ControlManifestEntry[] {
  const entries: readonly Readonly<
    [string, (typeof stageFourLivingInventoryFamilies)[number], string, string]
  >[] = [
    ...(
      [
        "orient",
        "learn",
        "explore",
        "investigate",
        "check",
        "explain",
        "connect",
      ] as const
    ).map(
      (step) =>
        [
          `LIVE-RHYTHM:${step}`,
          "LIVE-RHYTHM" as const,
          `${step} living-things step`,
          `Moves to the ${step} section.`,
        ] as const,
    ),
    ...LIVING_CASES.map(
      (item) =>
        [
          `LIVE-CASE:${item.id}`,
          "LIVE-CASE" as const,
          item.shortLabel,
          "Selects one precisely qualified case and its claim-level sources.",
        ] as const,
    ),
    ...LIVING_CASES.map(
      (item) =>
        [
          `LIVE-CLASSIFY:${item.id}`,
          "LIVE-CLASSIFY" as const,
          `Classification for ${item.shortLabel}`,
          "Records a living, once-living, never-living or virus-boundary classification.",
        ] as const,
    ),
    [
      "LIVE-SORT-CHECK",
      "LIVE-SORT-CHECK",
      "Check complete case sort",
      "Validates all 12 current qualified cases together.",
    ],
    [
      "LIVE-SORT-SAVE",
      "LIVE-SORT-SAVE",
      "Save current complete sort",
      "Saves only a complete current 12-case sort.",
    ],
    ...(
      [
        "movement-living",
        "movement-body",
        "reproduction-now",
        "reproduction-life-cycle",
        "unknown-absent",
        "unknown-unknown",
      ] as const
    ).map(
      (id) =>
        [
          `LIVE-CHECK:${id}`,
          "LIVE-CHECK" as const,
          id.replaceAll("-", " "),
          "Selects one misconception-check response.",
        ] as const,
    ),
    [
      "LIVE-CHECK",
      "LIVE-CHECK",
      "Check these ideas",
      "Checks movement, reproduction and unknown-evidence misconceptions.",
    ],
    ...(["prompt", "hint", "worked"] as const).map(
      (tier) =>
        [
          `LIVE-HELP:${tier}`,
          "LIVE-HELP" as const,
          tier === "worked"
            ? "Show practice-only worked example"
            : `Show ${tier}`,
          `Reveals the attempt-gated ${tier} support tier.`,
        ] as const,
    ),
    [
      "LIVE-CER-CASE",
      "LIVE-CER",
      "Case for CER",
      "Selects one non-virus CER case and starts a fresh attempt.",
    ],
    [
      "LIVE-CER-CLASSIFICATION",
      "LIVE-CER",
      "Classification claim",
      "Selects the CER classification.",
    ],
    [
      "LIVE-CER-CLAIM",
      "LIVE-CER",
      "Claim",
      "Records an independently worded classification claim.",
    ],
    ...LIVING_CASES.filter((item) => !item.boundary).flatMap((item) =>
      item.claims.map(
        (claim) =>
          [
            `LIVE-CER-EVIDENCE:${claim.id}`,
            "LIVE-CER" as const,
            `${item.shortLabel} ${claim.id} evidence`,
            "Selects one claim-level sourced observation for explanation.",
          ] as const,
      ),
    ),
    [
      "LIVE-CER-REASONING",
      "LIVE-CER",
      "Reasoning",
      "Explains how at least two supported observations work together.",
    ],
    [
      "LIVE-CER-LIMITATION",
      "LIVE-CER",
      "Limitation",
      "Records why one clue is insufficient or identifies an evidence boundary.",
    ],
    [
      "LIVE-CER-CHECK",
      "LIVE-CER",
      "Check CER",
      "Runs the strict non-virus semantic CER validator.",
    ],
    [
      "LIVE-CER-SAVE",
      "LIVE-CER",
      "Save valid non-virus CER",
      "Saves only an independent valid CER that did not use a worked example.",
    ],
    [
      "LIVE-CER-RESET",
      "LIVE-CER",
      "Reset CER attempt",
      "Clears the current CER fields while retaining disclosed help use and any worked-example lock.",
    ],
    [
      "LIVE-CER-FRESH",
      "LIVE-CER",
      "Reset the full activity for a fresh independent attempt",
      "Clears the complete activity state, including the practice-only worked-example lock and help history.",
    ],
    [
      "LIVE-RESET",
      "LIVE-RESET",
      "Reset unsaved living-things work",
      "Clears unsaved sort, check and CER state while preserving evidence.",
    ],
    [
      "LIVE-EXPORT",
      "LIVE-EXPORT",
      "Export living-things evidence",
      "Downloads the strict separate living-evidence v1 envelope.",
    ],
    [
      "LIVE-DELETE",
      "LIVE-DELETE",
      "Delete saved living-things evidence",
      "Deletes only living-things evidence after confirmation.",
    ],
  ];
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/living/evidence" as const,
    handler: "living-evidence-workspace",
    keyboard:
      "Native link, button, radio, checkbox, select, textarea and dialog keys; every visual has semantic text.",
    browserTest: "living-evidence.spec.ts:living route controls",
    nonVisualPath: true as const,
  }));
}

function habitatControlEntries(): readonly ControlManifestEntry[] {
  const entries: readonly Readonly<
    [string, (typeof stageFourHabitatInventoryFamilies)[number], string, string]
  >[] = [
    ...(
      [
        "orient",
        "learn",
        "explore",
        "investigate",
        "check",
        "explain",
        "connect",
      ] as const
    ).map(
      (step) =>
        [
          `HAB-RHYTHM:${step}`,
          "HAB-RHYTHM" as const,
          `${step} habitat step`,
          `Moves to the ${step} section.`,
        ] as const,
    ),
    ...(["tide", "salinity", "soft-sediment", "stormwater"] as const).map(
      (id) =>
        [
          `HAB-CONDITION:${id}`,
          "HAB-CONDITION" as const,
          id.replaceAll("-", " "),
          "Records one source-linked environmental condition in the virtual survey.",
        ] as const,
    ),
    ...(
      [
        "mangrove-roots",
        "saltmarsh-stems",
        "swamp-oak",
        "shorebird-habitat",
      ] as const
    ).map(
      (id) =>
        [
          `HAB-OBSERVATION:${id}`,
          "HAB-OBSERVATION" as const,
          id.replaceAll("-", " "),
          "Records one bounded source-linked virtual observation.",
        ] as const,
    ),
    ...(["hooka-point", "creek-bridges", "estuary-fringe"] as const).map(
      (id) =>
        [
          `HAB-STATION:${id}`,
          "HAB-STATION" as const,
          id.replaceAll("-", " "),
          "Selects a declared virtual observation station in the spatial organiser.",
        ] as const,
    ),
    ...(["observation-point", "transect", "quadrat"] as const).map(
      (id) =>
        [
          `HAB-METHOD:${id}`,
          "HAB-METHOD" as const,
          id.replaceAll("-", " "),
          "Selects a virtual sampling organiser and displays its evidence limits.",
        ] as const,
    ),
    [
      "HAB-INSPECT:organism",
      "HAB-INSPECT",
      "Habitat organism inspection",
      "Selects a source-linked local organism or plant-community inspection record.",
    ],
    ...(
      [
        ["record", "Teaching record", "Selects one source-linked species-level teaching record and resets its draft."],
        ["temporary-id", "Temporary ID", "Records the learner's provisional observation ID."],
        ["accepted-id", "Accepted ID", "Shows the authoritative accepted scientific ID as read-only."],
        ["structure", "Observable structural features", "Records only observable structural features from the teaching record."],
        ["microhabitat", "Microhabitat", "Records the bounded microhabitat context."],
        ["conditions", "Environmental conditions", "Records named environmental conditions."],
        ["behaviour-form", "Behaviour or form shown", "Separates what behaviour or form is actually shown from inference."],
        ["adaptation", "Adaptation evidence and its boundary", "Records source-backed adaptation evidence and its limit."],
        ["uncertainty", "Uncertainty or next question", "Records uncertainty or a next evidence question."],
      ] as const
    ).map(([suffix, accessibleName, effect]) => [
      `HAB-ORGANISM:${suffix}`,
      "HAB-ORGANISM" as const,
      accessibleName,
      effect,
    ] as const),
    [
      "HAB-SURVEY:method",
      "HAB-SURVEY",
      "Virtual observation method",
      "Records a repeatable, limitation-aware virtual observation method.",
    ],
    [
      "HAB-SURVEY:check",
      "HAB-SURVEY",
      "Check survey",
      "Validates the complete source-linked survey before saving.",
    ],
    [
      "HAB-SURVEY:save",
      "HAB-SURVEY",
      "Save checked survey",
      "Saves only a complete validated habitat survey.",
    ],
    [
      "HAB-REPORT:claim",
      "HAB-REPORT",
      "Claim",
      "Records a cautious adaptation claim.",
    ],
    [
      "HAB-REPORT:reasoning",
      "HAB-REPORT",
      "Reasoning",
      "Records feature-to-condition causal reasoning in the student’s own words.",
    ],
    [
      "HAB-REPORT:limitation",
      "HAB-REPORT",
      "Limitation",
      "Records a boundary of the virtual observation evidence.",
    ],
    [
      "HAB-REPORT:check",
      "HAB-REPORT",
      "Check report draft",
      "Checks the report draft and increments attempt-gated support.",
    ],
    [
      "HAB-REPORT:check-explain",
      "HAB-REPORT",
      "Check complete report",
      "Checks the final structured report.",
    ],
    [
      "HAB-REPORT:save",
      "HAB-REPORT",
      "Save checked report",
      "Saves only a valid independent report without a worked example.",
    ],
    [
      "HAB-REPORT:reset",
      "HAB-REPORT",
      "Reset report",
      "Clears unsaved report text and help history while retaining evidence.",
    ],
    ...(
      [
        ["aim", "Aim", "Records the investigation aim."],
        [
          "hypothesis",
          "Testable if–then hypothesis",
          "Records the fixed-model hypothesis.",
        ],
        [
          "iv",
          "Independent variable / comparison category",
          "Records the supplied record category being compared.",
        ],
        [
          "dv",
          "Dependent variable / recorded outcome",
          "Records the qualitative feature–condition outcome.",
        ],
        [
          "controls",
          "Controlled variables and evidence boundary",
          "Records fixed source, route and evidence controls.",
        ],
        [
          "safety",
          "Safety and fieldwork boundary",
          "Records public-access and supervision limits.",
        ],
        [
          "graph-na",
          "No graph is scientifically appropriate: these are fixed qualitative source records with no measured numerical variable or unit.",
          "Selects the justified no-graph path.",
        ],
        [
          "graph-records",
          "Source-record inventory graph only (not a graph of organisms, abundance or field measurements).",
          "Selects a labelled source-record inventory graph.",
        ],
        [
          "x-axis",
          "X-axis label",
          "Records the source-record graph x-axis label.",
        ],
        [
          "y-axis",
          "Y-axis label with unit",
          "Records the source-record graph y-axis label and unit.",
        ],
        [
          "pattern",
          "Pattern interpretation",
          "Records a qualitative source-record pattern interpretation.",
        ],
        [
          "improvements",
          "Improvements",
          "Records a measured, replicated fieldwork improvement.",
        ],
        [
          "check",
          "Check complete investigation",
          "Validates the complete bounded investigation.",
        ],
        [
          "export-csv",
          "Download CSV",
          "Downloads an anonymous CSV of the current investigation draft.",
        ],
        [
          "export-json",
          "Download JSON",
          "Downloads an anonymous JSON of the current investigation draft.",
        ],
        [
          "print",
          "Print investigation",
          "Opens the printable investigation record.",
        ],
        [
          "save",
          "Save complete investigation",
          "Saves only a checked complete investigation record.",
        ],
      ] as const
    ).map(
      ([suffix, accessibleName, effect]) =>
        [
          `HAB-INVESTIGATION:${suffix}`,
          "HAB-INVESTIGATION" as const,
          accessibleName,
          effect,
        ] as const,
    ),
    ...(["prompt", "hint", "worked"] as const).map(
      (tier) =>
        [
          `HAB-HELP:${tier}`,
          "HAB-HELP" as const,
          tier === "worked" ? "Show practice-only example" : `Show ${tier}`,
          `Reveals attempt-gated ${tier} support.`,
        ] as const,
    ),
  ];
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/habitat/investigate" as const,
    handler: "habitat-investigation-workspace",
    keyboard:
      "Native link, checkbox, select, textarea and button keys; all evidence is text and source-linked.",
    browserTest: "habitat-investigation.spec.ts:habitat route controls",
    nonVisualPath: true as const,
  }));
}

function progressControlEntries(): readonly ControlManifestEntry[] {
  return [
    {
      controlId: "PROGRESS-FILTER",
      familyId: "PROGRESS-FILTER",
      route: "/progress",
      accessibleName: "Show status",
      effect: "Filters only released outcome status cards.",
      handler: "native-select",
      keyboard: "Native select keys",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true,
    },
    ...(
      [
        "3.2.1",
        "3.2.2",
        "3.2.3",
        "3.2.4",
        "3.2.5",
        "3.2.6",
        "3.2.7",
        "3.2.8",
        "3.2.9",
        "3.2.10",
        "3.2.11",
        "3.1.1",
        "3.1.2",
        "3.1.3",
        "3.1.4",
        "3.1.5",
        "3.1.6",
        "3.3.1",
      ] as const
    ).map((outcome) => ({
      controlId: `PROGRESS-DETAIL:${outcome}`,
      familyId: "PROGRESS-DETAIL",
      route: "/progress" as const,
      accessibleName: "How this status is decided",
      effect: `Expands the released evidence criteria for outcome ${outcome}.`,
      handler: "native-details",
      keyboard: "Tab, then Enter or Space",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true as const,
    })),
    {
      controlId: "EVIDENCE-EXPORT:progress",
      familyId: "EVIDENCE-EXPORT",
      route: "/progress",
      accessibleName: "Export anonymous progress",
      effect: "Downloads a versioned anonymous evidence bundle.",
      handler: "download",
      keyboard: "Tab, then Enter or Space",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true,
    },
    {
      controlId: "EVIDENCE-IMPORT:progress",
      familyId: "EVIDENCE-IMPORT",
      route: "/progress",
      accessibleName: "Import anonymous progress",
      effect:
        "Previews a complete validated anonymous import before explicit merge or replace confirmation.",
      handler: "file-import-dialog",
      keyboard: "Tab, Enter or Space; Escape cancels dialog",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true,
    },
    {
      controlId: "EVIDENCE-PRINT:progress",
      familyId: "EVIDENCE-PRINT",
      route: "/progress",
      accessibleName: "Print progress summary",
      effect: "Opens the semantic progress summary for printing.",
      handler: "window-print",
      keyboard: "Tab, then Enter or Space",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true,
    },
    {
      controlId: "EVIDENCE-RESET-ALL:progress",
      familyId: "EVIDENCE-RESET-ALL",
      route: "/progress",
      accessibleName: "Delete submitted LifeLens evidence",
      effect:
        "Deletes only named LifeLens microscope, classification and living-things evidence after confirmation.",
      handler: "confirmation-dialog",
      keyboard: "Tab, Enter or Space; Escape cancels",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true,
    },
    ...(
      [
        [
          "EVIDENCE-IMPORT:file",
          "EVIDENCE-IMPORT",
          "Choose anonymous LifeLens evidence file",
          "Selects a local JSON file for validated preview.",
        ],
        [
          "EVIDENCE-IMPORT:reset-preview",
          "EVIDENCE-IMPORT",
          "Reset import preview",
          "Clears only the current import preview.",
        ],
        [
          "EVIDENCE-IMPORT:mode-merge",
          "EVIDENCE-IMPORT",
          "Merge with current validated evidence",
          "Selects merge import mode.",
        ],
        [
          "EVIDENCE-IMPORT:mode-replace",
          "EVIDENCE-IMPORT",
          "Replace submitted LifeLens evidence",
          "Selects replace import mode.",
        ],
        [
          "EVIDENCE-IMPORT:confirm",
          "EVIDENCE-IMPORT",
          "Confirm import",
          "Applies the selected validated import transaction.",
        ],
        [
          "EVIDENCE-IMPORT:cancel",
          "EVIDENCE-IMPORT",
          "Cancel import",
          "Closes the import preview without changing evidence.",
        ],
        [
          "PROGRESS-FILTER:reset-view",
          "PROGRESS-FILTER",
          "Reset progress view",
          "Restores the all-status progress filter.",
        ],
        [
          "EVIDENCE-EXPORT:copy-summary",
          "EVIDENCE-EXPORT",
          "Copyable progress summary",
          "Exposes the current anonymous progress summary as read-only text.",
        ],
        [
          "EVIDENCE-RESET-ALL:keep",
          "EVIDENCE-RESET-ALL",
          "Keep evidence",
          "Cancels deletion without changing evidence.",
        ],
        [
          "EVIDENCE-RESET-ALL:confirm",
          "EVIDENCE-RESET-ALL",
          "Delete evidence now",
          "Confirms deletion of the named anonymous evidence families.",
        ],
      ] as const
    ).map(([controlId, familyId, accessibleName, effect]) => ({
      controlId,
      familyId,
      route: "/progress" as const,
      accessibleName,
      effect,
      handler: "progress-workspace",
      keyboard:
        "Native input, textarea, radio and button keys; Escape closes dialogs.",
      browserTest:
        "progress.spec.ts:progress control manifest matches runtime controls",
      nonVisualPath: true as const,
    })),
  ];
}

export const stageOneInventoryFamilies = [
  "SHELL-SKIP",
  "SHELL-HOME",
  "CONTEXT-LINK",
  "SHELL-NAV",
  "SHELL-MENU",
  "SHELL-ABOUT-TABS",
  "PREF-MOTION",
  "PREF-GRAPHICS",
  "PREF-TEXT",
  "PWA-INSTALL",
  "PWA-UPDATE",
  "PWA-UPDATE-APPLY",
  "PWA-UPDATE-POSTPONE",
  "ROUTE-ERROR-FIXTURE",
  "ERROR-RETRY",
  "OFFLINE-RETRY",
] as const;

export const stageTwoMicroscopeInventoryFamilies = [
  "MIC-SECTION",
  "MIC-SLIDE",
  "MIC-OBJECTIVE",
  "MIC-STAGE-LEFT",
  "MIC-STAGE-RIGHT",
  "MIC-STAGE-UP",
  "MIC-STAGE-DOWN",
  "MIC-STAGE-MAP",
  "MIC-CENTRE",
  "MIC-COARSE-DEC",
  "MIC-COARSE-INC",
  "MIC-FINE-DEC",
  "MIC-FINE-INC",
  "MIC-LIGHT",
  "MIC-CONTRAST",
  "MIC-STAIN",
  "MIC-SCALE-TOGGLE",
  "MIC-MEASURE-START",
  "MIC-MEASURE-AXIS",
  "MIC-MEASURE-SAVE",
  "MIC-OBS-TEXT",
  "MIC-OBS-FEATURE",
  "MIC-TABLE-ADD",
  "MIC-TABLE-EDIT",
  "MIC-INVESTIGATION",
  "MIC-CHECK-ANSWER",
  "MIC-CHECK-SUBMIT",
  "MIC-HELP-PROMPT",
  "MIC-HELP-HINT",
  "MIC-HELP-WORKED",
  "MIC-EXPLAIN",
  "MIC-CONNECT",
  "MIC-CONNECT-SUBMIT",
  "MIC-RESET-VIEW",
  "MIC-EVIDENCE-SUMMARY",
  "EVIDENCE-SAVE",
  "EVIDENCE-RESET-ACTIVITY",
  "EVIDENCE-EXPORT",
  "EVIDENCE-PRINT",
] as const;

export const stageTwoDrawingInventoryFamilies = [
  "MIC-DRAW-OPEN",
  "MIC-DRAW-RETURN",
  "MIC-DRAW-TOOL",
  "MIC-DRAW-POINT",
  "MIC-DRAW-META",
  "MIC-DRAW-SUBMIT",
  "MIC-DRAW-OVERLAY",
  "MIC-DRAW-RESET-VIEW",
  "EVIDENCE-RESET-ACTIVITY",
  "EVIDENCE-RESET-ALL",
  "EVIDENCE-EXPORT",
  "EVIDENCE-PRINT",
] as const;

export const stageTwoTeacherInventoryFamilies = [
  "MIC-TEACHER-MODE",
  "MIC-TEACHER-TOGGLE",
  "MIC-TEACHER-PRESET",
  "MIC-TEACHER-RESET",
] as const;

export const stageThreePurposeInventoryFamilies = [
  "CLS-PURPOSE-OPEN",
  "CLS-CRITERION",
  "CLS-ASSIGN",
  "CLS-COMPARE-GROUPS",
  "CLS-PURPOSE-CHECK",
  "CLS-PURPOSE-EXPLAIN",
  "CLS-PURPOSE-CONNECT",
  "CLS-PURPOSE-RESET",
  "CLS-PURPOSE-EXPORT",
] as const;

export const stageThreeCompareInventoryFamilies = [
  "CLS-COMPARE-OPEN",
  "CLS-SPECIMEN",
  "CLS-FEATURE-CELL",
  "CLS-MATRIX-SUBMIT",
] as const;
export const stageThreeKeyInventoryFamilies = [
  "KEY-SET",
  "KEY-CHOICE",
  "KEY-BACK",
  "KEY-RESTART",
  "KEY-FEATURE-COMPARE",
  "KEY-VIEWER",
  "KEY-BUILDER-ADD",
  "KEY-BUILDER-EDIT",
  "KEY-BUILDER-DELETE",
  "KEY-BUILDER-RESET",
  "KEY-VALIDATE",
  "KEY-RUN-ALL",
  "KEY-SUBMIT",
  "KEY-EXPORT",
  "KEY-OPEN",
] as const;
export const stageThreeProgressInventoryFamilies = [
  "PROGRESS-FILTER",
  "PROGRESS-DETAIL",
  "EVIDENCE-EXPORT",
  "EVIDENCE-IMPORT",
  "EVIDENCE-PRINT",
  "EVIDENCE-RESET-ALL",
] as const;
export const stageFourTaxonomyInventoryFamilies = [
  "TAXONOMY-OPEN",
  "TAXON-SELECT",
  "TAXON-RANK",
  "BINOMIAL-INPUT",
  "TAXONOMY-CHECK",
  "TAXONOMY-SAVE",
  "TAXONOMY-RESET",
  "TAXONOMY-EXPORT",
  "TAXONOMY-DELETE",
  "TAXON-PAIR",
] as const;
export const stageFourLivingInventoryFamilies = [
  "LIVE-OPEN",
  "LIVE-RHYTHM",
  "LIVE-CASE",
  "LIVE-CLASSIFY",
  "LIVE-SORT-CHECK",
  "LIVE-SORT-SAVE",
  "LIVE-CHECK",
  "LIVE-HELP",
  "LIVE-CER",
  "LIVE-RESET",
  "LIVE-EXPORT",
  "LIVE-DELETE",
] as const;
export const stageFourHabitatInventoryFamilies = [
  "HAB-OPEN",
  "HAB-RHYTHM",
  "HAB-CONDITION",
  "HAB-OBSERVATION",
  "HAB-STATION",
  "HAB-METHOD",
  "HAB-INSPECT",
  "HAB-ORGANISM",
  "HAB-SURVEY",
  "HAB-REPORT",
  "HAB-INVESTIGATION",
  "HAB-HELP",
] as const;
export const stageFiveCellTheoryInventoryFamilies = [
  "CELL-OPEN",
  "CELL-RHYTHM",
  "CELL-SCALE",
  "CELL-THEORY",
  "CELL-HELP",
] as const;
export const stageFiveCellCompareInventoryFamilies = [
  "CELL-COMPARE-OPEN",
  "CELL-COMPARE-RHYTHM",
  "CELL-COMPARE",
  "CELL-COMPARE-HELP",
  "CELL-COMPARE-EXPLAIN",
  "CELL-MODEL-VIEW",
  "CELL-MODEL-NAV",
  "CELL-STRUCTURE",
] as const;
export const stageFiveOrganellesInventoryFamilies = [
  "ORGANELLES-OPEN",
  "ORGANELLES-RHYTHM",
  "ORGANELLES-MATCH",
  "ORGANELLES-CORRECT",
  "ORGANELLES-HELP",
] as const;
export const stageFiveCellProcessesInventoryFamilies = [
  "CELL-PROCESS-OPEN",
  "CELL-PROCESS-RHYTHM",
  "CELL-PROCESS-MAP",
  "CELL-PROCESS-CORRECT",
  "CELL-PROCESS-HELP",
  "PROCESS-MODEL",
] as const;
export const stageFiveCellSpecialisationInventoryFamilies = [
  "CELL-SPEC-OPEN",
  "CELL-SPEC-RHYTHM",
  "CELL-SPEC-MAP",
  "CELL-SPEC-EXPLAIN",
  "CELL-SPEC-RANGE",
  "CELL-SPEC-HELP",
] as const;
export const stageFiveCellOrganisationInventoryFamilies = [
  "CELL-ORG-OPEN",
  "CELL-ORG-RHYTHM",
  "CELL-ORG",
  "ORG-EXPLORER",
] as const;
export const stageFivePreparedSlidesInventoryFamilies = [
  "PREP-SLIDES-OPEN",
  "PREP-SLIDES-RHYTHM",
  "PREP-SLIDES",
] as const;
export const stageFiveDossierInventoryFamilies = [
  "DOSSIER-OPEN",
  "DOSSIER-RHYTHM",
  "DOSSIER-SOURCE",
  "DOSSIER-REASON",
  "DOSSIER-CELLS",
  "DOSSIER-HABITAT",
  "DOSSIER-SYNTHESIS",
  "DOSSIER-CHECK",
  "DOSSIER-SAVE",
  "DOSSIER-EXPORT",
  "DOSSIER-RESET",
] as const;
export const stageSixPracticeInventoryFamilies = [
  "PRACTICE-OPEN",
  "PRACTICE-MODE",
  "PRACTICE-OUTCOME",
  "PRACTICE-ANSWER",
  "PRACTICE-CHECK",
  "PRACTICE-NEXT",
  "PRACTICE-HELP",
  "PRACTICE-RESET",
  "PRACTICE-DELETE",
] as const;

export const stageSixMasteryInventoryFamilies = [
  "MASTER-OPEN",
  "MASTER-START",
  "MASTER-ANSWER",
  "MASTER-ORDER",
  "MASTER-CHECK",
  "MASTER-NEXT",
  "MASTER-HELP",
] as const;

export const stageSixExploreInventoryFamilies = [
  "EXPLORE-FILTER",
  "EXPLORE-OPEN",
  "GLOSSARY-SEARCH",
  "GLOSSARY-FILTER",
] as const;

export const stageSixTeacherBoardInventoryFamilies = [
  "TEACHER-BOARD-FILTER",
  "TEACHER-BOARD-OPEN",
  "TEACHER-ASSIGNMENT",
  "TEACHER-ACTIVITY-OPEN",
  "TEACHER-SHEET",
  "TEACHER-DATA",
  "TEACHER-RESET",
  "TEACHER-GAME-OPEN",
] as const;

export const stageSixGameInventoryFamilies = [
  "GAME-LAUNCH",
  "GAME-ACTION",
  "GAME-REPLAY",
  "GAME-DEEPER",
] as const;

function outcomeGameControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...releasedOutcomeCatalogue.map((game) => ({
      controlId: `GAME-LAUNCH:${game.code}`,
      familyId: "GAME-LAUNCH",
      accessibleName: `Play ${game.gameTitle}`,
      effect: `Opens the public ${game.code} mini-game without student data.`,
      handler: "native-link",
      keyboard: "Tab, then Enter",
    })),
    {
      controlId: "GAME-ACTION:registered",
      familyId: "GAME-ACTION",
      accessibleName: "Outcome game action",
      effect: "Changes the current visual simulation state without writing Progress or evidence.",
      handler: "outcome-game",
      keyboard: "Native button controls; Tab, then Enter or Space",
    },
    {
      controlId: "GAME-REPLAY:registered",
      familyId: "GAME-REPLAY",
      accessibleName: "Play again",
      effect: "Resets only the current transient game round.",
      handler: "outcome-game-reset",
      keyboard: "Tab, then Enter or Space",
    },
    {
      controlId: "GAME-DEEPER:registered",
      familyId: "GAME-DEEPER",
      accessibleName: "Explore the deeper activity",
      effect: "Opens the existing detailed activity without treating game play as formal evidence.",
      handler: "native-link",
      keyboard: "Tab, then Enter",
    },
  ];
  return entries.map((entry) => ({
    ...entry,
    route: "/play" as const,
    browserTest: "outcome-games.spec.ts:public outcome games",
    nonVisualPath: true as const,
  }));
}

function cellSpecialisationControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "learn",
      "explore",
      "investigate",
      "check",
      "explain",
      "connect",
    ].map((x) => [
      `CELL-SPEC-RHYTHM:${x}`,
      "CELL-SPEC-RHYTHM",
      `${x} specialised-cell step`,
    ]),
    ...SPECIALISED_CELLS.map((x) => [
      `CELL-SPEC-MAP:${x.id}`,
      "CELL-SPEC-MAP",
      `${x.label} feature`,
    ]),
    ["CELL-SPEC-MAP:check", "CELL-SPEC-MAP", "Check feature links"],
    ["CELL-SPEC-MAP:save", "CELL-SPEC-MAP", "Save 3.2.8 feature map"],
    [
      "CELL-SPEC-EXPLAIN:case",
      "CELL-SPEC-EXPLAIN",
      "Selected specialised cell",
    ],
    [
      "CELL-SPEC-EXPLAIN:text",
      "CELL-SPEC-EXPLAIN",
      "Structure–function explanation",
    ],
    [
      "CELL-SPEC-EXPLAIN:labour",
      "CELL-SPEC-EXPLAIN",
      "Why specialisation is needed in a multicellular organism",
    ],
    [
      "CELL-SPEC-EXPLAIN:limitation",
      "CELL-SPEC-EXPLAIN",
      "Model or evidence limitation",
    ],
    ["CELL-SPEC-EXPLAIN:check", "CELL-SPEC-EXPLAIN", "Check explanation draft"],
    [
      "CELL-SPEC-EXPLAIN:check-complete",
      "CELL-SPEC-EXPLAIN",
      "Check complete explanation",
    ],
    ["CELL-SPEC-EXPLAIN:save", "CELL-SPEC-EXPLAIN", "Save 3.2.8 explanation"],
    ["CELL-SPEC-EXPLAIN:reset", "CELL-SPEC-EXPLAIN", "Reset explanation"],
    ["CELL-SPEC-RANGE:save", "CELL-SPEC-RANGE", "Save 3.2.10 range case"],
    ["CELL-SPEC-HELP:prompt", "CELL-SPEC-HELP", "Show prompt"],
    ["CELL-SPEC-HELP:hint", "CELL-SPEC-HELP", "Show hint"],
    ["CELL-SPEC-HELP:worked", "CELL-SPEC-HELP", "Show practice-only example"],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect: "Operates the specialised-cell evidence activity.",
    route: "/cells/specialisation" as const,
    handler: "cell-specialisation-workspace",
    keyboard: "Native link, select, textarea and button keys.",
    browserTest: "cell-specialisation.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}
function cellOrganisationControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "learn",
      "explore",
      "investigate",
      "check",
      "explain",
      "connect",
    ].map((x) => [
      `CELL-ORG-RHYTHM:${x}`,
      "CELL-ORG-RHYTHM",
      `${x} cellular-organisation step`,
    ]),
    ["CELL-ORG:case", "CELL-ORG", "Organisation case"],
    ...[1, 2, 3, 4, 5].map((x) => [
      `CELL-ORG:level-${x}`,
      "CELL-ORG",
      `${["Cell", "Tissue", "Organ", "Organ system", "Organism"][x - 1]} in organisation chain`,
    ]),
    ["CELL-ORG:explanation", "CELL-ORG", "Explain the levels and a boundary"],
    ["CELL-ORG:check", "CELL-ORG", "Check organisation chain"],
    ["CELL-ORG:save", "CELL-ORG", "Save checked chain"],
    ["CELL-ORG:reset", "CELL-ORG", "Reset hierarchy"],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect: "Operates the cellular-organisation activity.",
    route: "/cells/organisation" as const,
    handler: "cell-organisation-workspace",
    keyboard: "Native link, select, textarea and button keys.",
    browserTest: "cell-organisation.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}

function preparedSlidesControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "plan",
      "observe",
      "draw",
      "compare",
      "conclude",
      "review",
    ].map((step) => [
      `PREP-SLIDES-RHYTHM:${step}`,
      "PREP-SLIDES-RHYTHM",
      `${step} prepared-slide step`,
    ]),
    ["PREP-SLIDES:teacher-label", "PREP-SLIDES", "Teacher/session label"],
    ["PREP-SLIDES:session-label", "PREP-SLIDES", "Session label"],
    [
      "PREP-SLIDES:procedure-reference",
      "PREP-SLIDES",
      "Teacher-provided procedure reference",
    ],
    ["PREP-SLIDES:plan", "PREP-SLIDES", "Prepared-slide plan"],
    [
      "PREP-SLIDES:variables-compared",
      "PREP-SLIDES",
      "Variable being compared",
    ],
    [
      "PREP-SLIDES:controlled-conditions",
      "PREP-SLIDES",
      "Conditions kept consistent",
    ],
    ["PREP-SLIDES:method", "PREP-SLIDES", "High-level method record"],
    ["PREP-SLIDES:safety", "PREP-SLIDES", "High-level safety record"],
    [
      "PREP-SLIDES:safety-boundary",
      "PREP-SLIDES",
      "High-level safety boundary",
    ],
    ...["animal-epithelial", "plant-conducting-tissue"].flatMap((category) => [
      [
        `PREP-SLIDES:visibility-${category}`,
        "PREP-SLIDES",
        `${category} visibility status`,
      ],
      [
        `PREP-SLIDES:observation-scale-${category}`,
        "PREP-SLIDES",
        `${category} observation magnification or scale`,
      ],
      [
        `PREP-SLIDES:drawing-scale-${category}`,
        "PREP-SLIDES",
        `${category} drawing magnification or scale`,
      ],
      [
        `PREP-SLIDES:observation-${category}`,
        "PREP-SLIDES",
        `${category} observation`,
      ],
      [
        `PREP-SLIDES:drawing-title-${category}`,
        "PREP-SLIDES",
        `${category} drawing title`,
      ],
      [
        `PREP-SLIDES:drawing-note-${category}`,
        "PREP-SLIDES",
        `${category} drawing note`,
      ],
    ]),
    ...[
      ["animal-epithelial", "cells in a sheet or layer"],
      ["animal-epithelial", "cell boundaries"],
      ["animal-epithelial", "nuclei or darker internal regions"],
      ["animal-epithelial", "an uneven or folded edge"],
      ["plant-conducting-tissue", "tube-like spaces or vessels"],
      ["plant-conducting-tissue", "thicker cell walls"],
      ["plant-conducting-tissue", "repeating tissue pattern"],
      ["plant-conducting-tissue", "a boundary between tissue regions"],
    ].map(([category, feature]) => [
      `PREP-SLIDES:drawing-feature-${category}-${feature}`,
      "PREP-SLIDES",
      `${category} drawing feature: ${feature}`,
    ]),
    [
      "PREP-SLIDES:comparison",
      "PREP-SLIDES",
      "Visible similarity or difference",
    ],
    [
      "PREP-SLIDES:comparison-limitations",
      "PREP-SLIDES",
      "Comparison limitations",
    ],
    ["PREP-SLIDES:conclusion", "PREP-SLIDES", "Cautious conclusion"],
    [
      "PREP-SLIDES:conclusion-limitations",
      "PREP-SLIDES",
      "Conclusion limitations",
    ],
    ["PREP-SLIDES:save", "PREP-SLIDES", "Record for teacher review"],
    ["PREP-SLIDES:export", "PREP-SLIDES", "Export anonymous record"],
    ["PREP-SLIDES:print", "PREP-SLIDES", "Print record"],
    ["PREP-SLIDES:reset", "PREP-SLIDES", "Reset unsaved record"],
    ["PREP-SLIDES:delete-saved", "PREP-SLIDES", "Delete saved records"],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName]) => ({
    controlId,
    familyId,
    accessibleName,
    effect: "Operates a teacher-review-only prepared-slide practical record.",
    route: "/investigations/prepared-slides" as const,
    handler: "prepared-slides-workspace",
    keyboard:
      "Native input, textarea, checkbox, details, link and button keys.",
    browserTest: "prepared-slides.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}

function microscopeControlEntries(): readonly ControlManifestEntry[] {
  const definitions: readonly Readonly<{
    familyId: (typeof stageTwoMicroscopeInventoryFamilies)[number];
    name: string;
    effect: string;
    conditional?: ControlManifestEntry["conditional"];
  }>[] = [
    {
      familyId: "MIC-SECTION",
      name: "Microscope learning step",
      effect: "Moves to one of the seven connected learning steps.",
    },
    {
      familyId: "MIC-SLIDE",
      name: "Specimen slide",
      effect:
        "Selects one reviewed local specimen and resets its optical view.",
    },
    {
      familyId: "MIC-OBJECTIVE",
      name: "Objective lens",
      effect:
        "Changes supported objective only after centring when power increases.",
    },
    {
      familyId: "MIC-STAGE-LEFT",
      name: "Move specimen left",
      effect: "Moves the bounded stage left.",
    },
    {
      familyId: "MIC-STAGE-RIGHT",
      name: "Move specimen right",
      effect: "Moves the bounded stage right.",
    },
    {
      familyId: "MIC-STAGE-UP",
      name: "Move specimen up",
      effect: "Moves the bounded stage up.",
    },
    {
      familyId: "MIC-STAGE-DOWN",
      name: "Move specimen down",
      effect: "Moves the bounded stage down.",
    },
    {
      familyId: "MIC-STAGE-MAP",
      name: "Specimen stage map",
      effect: "Moves the stage by pointer or arrow keys; Home centres.",
    },
    {
      familyId: "MIC-CENTRE",
      name: "Centre specimen",
      effect: "Centres the reviewed specimen target.",
    },
    {
      familyId: "MIC-COARSE-DEC",
      name: "Coarse focus lower",
      effect: "Lowers focus by 0.08 except at 40× objective.",
    },
    {
      familyId: "MIC-COARSE-INC",
      name: "Coarse focus higher",
      effect: "Raises focus by 0.08 except at 40× objective.",
    },
    {
      familyId: "MIC-FINE-DEC",
      name: "Fine focus lower",
      effect: "Lowers focus by 0.01.",
    },
    {
      familyId: "MIC-FINE-INC",
      name: "Fine focus higher",
      effect: "Raises focus by 0.01.",
    },
    {
      familyId: "MIC-LIGHT",
      name: "Illumination",
      effect: "Changes display illumination without changing evidence.",
    },
    {
      familyId: "MIC-CONTRAST",
      name: "Contrast",
      effect: "Changes display contrast without changing scientific state.",
    },
    {
      familyId: "MIC-STAIN",
      name: "Stain or display preset",
      effect:
        "Applies a configured display preset without claiming a physical stain.",
    },
    {
      familyId: "MIC-SCALE-TOGGLE",
      name: "Show calibrated scale bar",
      effect: "Shows a source-derived scale only on a calibrated slide.",
      conditional: "calibrated-slide",
    },
    {
      familyId: "MIC-MEASURE-START",
      name: "Measure specimen size",
      effect: "Opens calibrated size estimation only when warranted.",
      conditional: "calibrated-slide",
    },
    {
      familyId: "MIC-MEASURE-AXIS",
      name: "Measurement axis and fraction",
      effect: "Selects a named axis and strict occupied fraction.",
    },
    {
      familyId: "MIC-MEASURE-SAVE",
      name: "Add size estimate to observation",
      effect:
        "Adds a validated estimate, units and uncertainty to unsaved observation.",
    },
    {
      familyId: "MIC-OBS-TEXT",
      name: "Specimen observation",
      effect: "Records a bounded Unicode observation.",
    },
    {
      familyId: "MIC-OBS-FEATURE",
      name: "Feature evidence status",
      effect: "Marks a reviewed feature observed, uncertain or not visible.",
    },
    {
      familyId: "MIC-TABLE-ADD",
      name: "Add observation to results table",
      effect: "Adds a validated unsaved observation row.",
    },
    {
      familyId: "MIC-TABLE-EDIT",
      name: "Delete observation",
      effect: "Deletes only the selected unsaved row.",
    },
    {
      familyId: "MIC-INVESTIGATION",
      name: "Investigation field",
      effect:
        "Records question, aim, variables, method, safety, conclusion and limitation.",
    },
    {
      familyId: "MIC-CHECK-ANSWER",
      name: "Microscope check answer",
      effect: "Records a local validated question response.",
    },
    {
      familyId: "MIC-CHECK-SUBMIT",
      name: "Check microscope answer",
      effect: "Validates a response and explains the result.",
    },
    {
      familyId: "MIC-HELP-PROMPT",
      name: "Show a prompt",
      effect: "Shows the configured general prompt.",
    },
    {
      familyId: "MIC-HELP-HINT",
      name: "Show a targeted hint",
      effect: "Shows a targeted hint only after an attempt.",
    },
    {
      familyId: "MIC-HELP-WORKED",
      name: "Show worked reasoning",
      effect: "Shows worked reasoning only after two attempts.",
    },
    {
      familyId: "MIC-EXPLAIN",
      name: "Microscope explanation",
      effect: "Records distinct claim, numeric evidence and causal reasoning.",
    },
    {
      familyId: "MIC-CONNECT",
      name: "Microscope connection",
      effect: "Applies source-resolution learning to an SEM context.",
    },
    {
      familyId: "MIC-CONNECT-SUBMIT",
      name: "Check connection",
      effect: "Validates the implemented SEM connection.",
    },
    {
      familyId: "MIC-RESET-VIEW",
      name: "Reset microscope view",
      effect: "Restores optical defaults while preserving work and evidence.",
    },
    {
      familyId: "EVIDENCE-SAVE",
      name: "Save microscope evidence",
      effect: "Saves only validated anonymous evidence.",
    },
    {
      familyId: "EVIDENCE-RESET-ACTIVITY",
      name: "Reset this activity",
      effect: "Clears confirmed unsaved work and preserves submitted evidence.",
    },
    {
      familyId: "EVIDENCE-EXPORT",
      name: "Export anonymous evidence",
      effect: "Downloads validated anonymous microscope evidence.",
    },
    {
      familyId: "EVIDENCE-PRINT",
      name: "Print investigation",
      effect: "Opens the semantic print view.",
    },
  ];
  return definitions.map((definition) => ({
    controlId: definition.familyId,
    familyId: definition.familyId,
    route: "/microscope" as const,
    accessibleName: definition.name,
    effect: definition.effect,
    handler: "microscope-workspace",
    keyboard:
      "Native form/button keys; pointer controls have named keyboard alternatives",
    browserTest: "microscope.spec.ts:controls",
    nonVisualPath: true as const,
    ...(definition.conditional ? { conditional: definition.conditional } : {}),
  }));
}

function drawingControlEntries(): readonly ControlManifestEntry[] {
  const routeLinks: readonly ControlManifestEntry[] = [
    {
      controlId: "MIC-DRAW-OPEN:home",
      familyId: "MIC-DRAW-OPEN",
      route: "/",
      accessibleName: "Open scientific drawing",
      effect: "Navigates from the learning map to the released drawing route.",
      handler: "native-link",
      keyboard: "Tab, then Enter",
      browserTest: "drawing.spec.ts:drawing route is linked",
      nonVisualPath: true,
    },
    {
      controlId: "MIC-DRAW-OPEN:microscope",
      familyId: "MIC-DRAW-OPEN",
      route: "/microscope",
      accessibleName: "Open scientific drawing",
      effect:
        "Navigates from the microscope investigation to its drawing task.",
      handler: "native-link",
      keyboard: "Tab, then Enter",
      browserTest: "drawing.spec.ts:drawing route is linked",
      nonVisualPath: true,
    },
    {
      controlId: "MIC-DRAW-RETURN",
      familyId: "MIC-DRAW-RETURN",
      route: "/microscope/drawing",
      accessibleName: "Return to microscope investigation",
      effect: "Returns to the released student microscope route.",
      handler: "native-link",
      keyboard: "Tab, then Enter",
      browserTest: "drawing.spec.ts:drawing route is linked",
      nonVisualPath: true,
    },
  ];
  const definitions = [
    [
      "MIC-DRAW-TOOL:drawing",
      "MIC-DRAW-TOOL",
      "Drawing tool",
      "Selects outline, label or erase behaviour for pointer and keyboard.",
    ],
    [
      "MIC-DRAW-POINT:drawing",
      "MIC-DRAW-POINT",
      "Drawing point or feature",
      "Adds or removes a visual point/label or structured observable feature.",
    ],
    [
      "MIC-DRAW-META:drawing",
      "MIC-DRAW-META",
      "Scientific drawing field",
      "Records title, specimen, magnification/scale, annotation and uncertainty.",
    ],
    [
      "MIC-DRAW-SUBMIT",
      "MIC-DRAW-SUBMIT",
      "Submit scientific drawing",
      "Validates and retains anonymous outcome 3.2.7 drawing evidence.",
    ],
    [
      "MIC-DRAW-OVERLAY",
      "MIC-DRAW-OVERLAY",
      "Show reviewed comparison overlay",
      "Shows a reviewed visual or text comparison only after valid submission.",
    ],
    [
      "MIC-DRAW-RESET-VIEW",
      "MIC-DRAW-RESET-VIEW",
      "Reset drawing view",
      "Hides comparison and resets cursor/tool while preserving draft and evidence.",
    ],
    [
      "EVIDENCE-RESET-ACTIVITY:drawing",
      "EVIDENCE-RESET-ACTIVITY",
      "Reset drawing activity",
      "Clears confirmed unsaved drawing work while preserving evidence.",
    ],
    [
      "EVIDENCE-RESET-ALL:drawing",
      "EVIDENCE-RESET-ALL",
      "Delete submitted microscope evidence",
      "Deletes submitted microscope evidence only after explicit confirmation.",
    ],
    [
      "EVIDENCE-EXPORT:drawing",
      "EVIDENCE-EXPORT",
      "Export anonymous evidence",
      "Downloads validated anonymous microscope and drawing evidence.",
    ],
    [
      "EVIDENCE-PRINT:drawing",
      "EVIDENCE-PRINT",
      "Print scientific drawing",
      "Opens a semantic print view without changing evidence.",
    ],
  ] as const;
  return [
    ...routeLinks,
    ...definitions.map(([controlId, familyId, accessibleName, effect]) => ({
      controlId,
      familyId,
      route: "/microscope/drawing" as const,
      accessibleName,
      effect,
      handler: "scientific-drawing-workspace",
      keyboard:
        "Native form/button keys; canvas actions also use arrows and Enter; structured path avoids pointer and canvas",
      browserTest: "drawing.spec.ts:visible drawing controls",
      nonVisualPath: true as const,
    })),
  ];
}

function teacherControlEntries(): readonly ControlManifestEntry[] {
  const entries: readonly Readonly<{
    controlId: string;
    familyId: (typeof stageTwoTeacherInventoryFamilies)[number];
    accessibleName: string;
    effect: string;
  }>[] = [
    {
      controlId: "MIC-TEACHER-MODE",
      familyId: "MIC-TEACHER-MODE",
      accessibleName: "Presentation layout",
      effect:
        "Switches between large presentation and compact presenter layouts without changing the selected source or teaching layers.",
    },
    ...(["labels", "values", "annotations", "answers", "limits"] as const).map(
      (layer) => ({
        controlId: `MIC-TEACHER-TOGGLE:${layer}`,
        familyId: "MIC-TEACHER-TOGGLE" as const,
        accessibleName: `Show ${layer === "limits" ? "model limitations" : layer === "answers" ? "suggested answers" : layer}`,
        effect: `Shows or hides the configured ${layer} layer in both the projected display and semantic presentation state.`,
      }),
    ),
    {
      controlId: "MIC-TEACHER-PRESET",
      familyId: "MIC-TEACHER-PRESET",
      accessibleName: "Microscope preset",
      effect:
        "Applies a configured display-only preset and updates the student-data-free preset query string.",
    },
    ...(
      [
        "onion-orient",
        "onion-labels",
        "scale-practice",
        "model-limits",
      ] as const
    ).map((preset) => ({
      controlId: `MIC-TEACHER-PRESET:link:${preset}`,
      familyId: "MIC-TEACHER-PRESET" as const,
      accessibleName: `/teacher?preset=${preset}`,
      effect: `Opens the configured ${preset} display-only deep link with no student data.`,
    })),
    {
      controlId: "MIC-TEACHER-RESET",
      familyId: "MIC-TEACHER-RESET",
      accessibleName: "Reset presentation",
      effect:
        "Restores the onion orientation preset, its default teaching layers and the large layout without changing student data.",
    },
  ];
  return entries.map((entry) => ({
    ...entry,
    route: "/teacher" as const,
    handler: "teacher-presentation-workspace",
    keyboard: "Native form/button keys; no pointer-only controls",
    browserTest: "teacher.spec.ts:controls",
    nonVisualPath: true as const,
  }));
}

function teacherBoardControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    {
      controlId: "TEACHER-BOARD-FILTER:topic",
      familyId: "TEACHER-BOARD-FILTER",
      accessibleName: "Route topic",
      effect:
        "Filters the read-only teacher route board without reading student records or adding a route.",
    },
    ...teacherRouteBoardEntries.map((entry) => ({
      controlId: `TEACHER-BOARD-OPEN:${entry.controlSuffix}`,
      familyId: "TEACHER-BOARD-OPEN",
      accessibleName: `Open ${entry.label}`,
      effect: `Opens the released ${entry.label} student route without adding student data to the link.`,
    })),
  ];
  return entries.map((entry) => ({
    ...entry,
    route: "/teacher" as const,
    handler: "teacher-route-board",
    keyboard: "Native select and link keys; no pointer-only controls",
    browserTest: "teacher.spec.ts:route-board",
    nonVisualPath: true as const,
  }));
}

function teacherToolkitControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    {
      controlId: "TEACHER-GAME-OPEN:lobby",
      accessibleName: "Open all student mini-games",
      effect: "Opens the public outcome-game lobby without encoding student data.",
    },
    ...releasedOutcomeCatalogue.map((game) => ({
      controlId: `TEACHER-GAME-OPEN:${game.code}`,
      accessibleName: `Play ${game.gameTitle}`,
      effect: `Opens the stable ${game.code} student mini-game link without encoding student data.`,
    })),
    {
      controlId: "TEACHER-ASSIGNMENT:select",
      accessibleName: "Assignment preset",
      effect:
        "Selects a local, student-data-free teaching preset and updates its query-string deep link.",
    },
    ...teacherAssignments.flatMap((assignment) => [
      {
        controlId: `TEACHER-ASSIGNMENT:link:${assignment.id}`,
        accessibleName: `/teacher?assignment=${assignment.id}`,
        effect:
          "Opens the local teaching-preset deep link without learner data.",
      },
      {
        controlId: `TEACHER-ACTIVITY-OPEN:${assignment.id}`,
        accessibleName: `Open ${assignment.activityLabel}`,
        effect:
          "Opens the selected released activity at its named learning step.",
      },
    ]),
    {
      controlId: "TEACHER-SHEET:print",
      accessibleName: "Print selected sheet",
      effect:
        "Opens the browser print dialogue for the selected planning sheet.",
    },
    {
      controlId: "TEACHER-DATA:open-progress",
      accessibleName: "Open anonymous import/export",
      effect: "Opens the validated anonymous evidence transfer controls.",
    },
    {
      controlId: "TEACHER-RESET:current",
      accessibleName: "Reset teacher tools",
      effect:
        "Opens a confirmation before resetting only teacher-page configuration.",
    },
    {
      controlId: "TEACHER-RESET:all",
      accessibleName: "Reset all LifeLens data",
      effect:
        "Opens a confirmation before deleting LifeLens browser data on this device.",
    },
    {
      controlId: "TEACHER-RESET:current-confirm",
      accessibleName: "Reset teacher tools",
      effect:
        "Confirms reset of the local teacher-page configuration without reading learner evidence.",
    },
    {
      controlId: "TEACHER-RESET:current-cancel",
      accessibleName: "Cancel",
      effect: "Closes the teacher configuration reset confirmation.",
    },
    {
      controlId: "TEACHER-RESET:all-confirm",
      accessibleName: "Delete all LifeLens data",
      effect:
        "Confirms deletion of LifeLens data stored in this browser on this device.",
    },
    {
      controlId: "TEACHER-RESET:all-cancel",
      accessibleName: "Cancel",
      effect: "Closes the all-data reset confirmation.",
    },
  ];
  return entries.map((entry) => ({
    ...entry,
    familyId: entry.controlId.startsWith("TEACHER-GAME-OPEN")
      ? "TEACHER-GAME-OPEN"
      : entry.controlId.split(":")[0]!,
    route: "/teacher" as const,
    handler: "teacher-toolkit",
    keyboard:
      "Native select, link and button keys; confirmations use native dialog controls.",
    browserTest: "teacher.spec.ts:toolkit",
    nonVisualPath: true as const,
  }));
}

function classificationPurposeControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    [
      "CLS-CRITERION:card-records-wings",
      "CLS-CRITERION",
      "The card records wings",
      "Selects a card-record evidence criterion without inferring organism absence.",
    ],
    [
      "CLS-CRITERION:card-records-hair",
      "CLS-CRITERION",
      "The card records hair or fur",
      "Selects a card-record evidence criterion without inferring organism absence.",
    ],
    [
      "CLS-CRITERION:matching-label",
      "CLS-CRITERION",
      "Temporary matching-group name",
      "Records a transparent temporary group name.",
    ],
    [
      "CLS-CRITERION:other-label",
      "CLS-CRITERION",
      "Temporary other-group name",
      "Records a transparent second group name.",
    ],
    ...(
      ["kookaburra", "brown-snake", "blue-tongue", "wombat"] as const
    ).flatMap((id) => [
      [
        `CLS-ASSIGN:${id}:matches`,
        "CLS-ASSIGN",
        `${id} matching group`,
        "Places the card in the group matching the declared criterion.",
      ],
      [
        `CLS-ASSIGN:${id}:other`,
        "CLS-ASSIGN",
        `${id} other group`,
        "Places the card in the non-matching group.",
      ],
    ]),
    [
      "CLS-ASSIGN:check",
      "CLS-ASSIGN",
      "Check provisional grouping",
      "Validates every placement against the declared observation.",
    ],
    [
      "CLS-COMPARE-GROUPS:different-criteria",
      "CLS-COMPARE-GROUPS",
      "Different criteria make different groups",
      "Selects the evidence-based curator comparison.",
    ],
    [
      "CLS-COMPARE-GROUPS:one-is-wrong",
      "CLS-COMPARE-GROUPS",
      "One curator is wrong",
      "Selects the incorrect comparison explanation for specific feedback.",
    ],
    [
      "CLS-COMPARE-GROUPS:common-names",
      "CLS-COMPARE-GROUPS",
      "Common names are the only difference",
      "Selects the incorrect comparison explanation for specific feedback.",
    ],
    [
      "CLS-COMPARE-GROUPS:check",
      "CLS-COMPARE-GROUPS",
      "Check comparison",
      "Assesses the curator comparison without saving it.",
    ],
    [
      "CLS-COMPARE-GROUPS:save",
      "CLS-COMPARE-GROUPS",
      "Save comparison record",
      "Saves a valid anonymous comparison record.",
    ],
    ...(["organise", "identify", "communicate", "compare"] as const).map(
      (id) => [
        `CLS-PURPOSE-CHECK:${id}`,
        "CLS-PURPOSE-CHECK",
        id,
        `Selects ${id} as a supported purpose of classification.`,
      ],
    ),
    [
      "CLS-PURPOSE-CHECK:submit",
      "CLS-PURPOSE-CHECK",
      "Check purpose answer",
      "Assesses the complete purpose selection.",
    ],
    [
      "CLS-PURPOSE-EXPLAIN:claim",
      "CLS-PURPOSE-EXPLAIN",
      "Classification claim",
      "Selects a claim about the role of classification.",
    ],
    [
      "CLS-PURPOSE-EXPLAIN:evidence",
      "CLS-PURPOSE-EXPLAIN",
      "Evidence from curator comparison",
      "Records bounded evidence text.",
    ],
    [
      "CLS-PURPOSE-EXPLAIN:reasoning",
      "CLS-PURPOSE-EXPLAIN",
      "Classification reasoning",
      "Records independently assessed purpose reasoning.",
    ],
    [
      "CLS-PURPOSE-EXPLAIN:submit",
      "CLS-PURPOSE-EXPLAIN",
      "Assess explanation",
      "Validates a structured explanation without saving it.",
    ],
    [
      "CLS-PURPOSE-EXPLAIN:save",
      "CLS-PURPOSE-EXPLAIN",
      "Save explanation evidence",
      "Saves independently validated anonymous explanation evidence.",
    ],
    ...(["shared-labels", "colour-order", "single-observer"] as const).map(
      (id) => [
        `CLS-PURPOSE-CONNECT:${id}`,
        "CLS-PURPOSE-CONNECT",
        id,
        "Selects a record-handover explanation for feedback.",
      ],
    ),
    [
      "CLS-PURPOSE-CONNECT:submit",
      "CLS-PURPOSE-CONNECT",
      "Check connection",
      "Assesses the record-handover application.",
    ],
    [
      "CLS-PURPOSE-RESET",
      "CLS-PURPOSE-RESET",
      "Reset this activity",
      "Clears unsaved responses and preserves saved evidence.",
    ],
    [
      "CLS-PURPOSE-EXPORT",
      "CLS-PURPOSE-EXPORT",
      "Export anonymous classification evidence",
      "Downloads saved anonymous classification evidence.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/classify/purpose" as const,
    handler: "classification-purpose-workspace",
    keyboard:
      "Native radio, checkbox, text field and button keys; all collection information and results are textual.",
    browserTest: "classification-purpose.spec.ts:purpose route controls",
    nonVisualPath: true as const,
  }));
}

function classificationCompareControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...(
      [
        "group-1",
        "feature-1",
        "group-2",
        "feature-2",
        "check",
        "between-supported",
        "between-within-only",
        "between-relatedness",
        "between-check",
      ] as const
    ).map((id) => [
      `CLS-SPECIMEN:${id}`,
      "CLS-SPECIMEN",
      id.replaceAll("-", " "),
      "Selects or checks a bounded structural comparison claim.",
    ]),
    ...(
      [
        "common-wombat",
        "eastern-grey-kangaroo",
        "eastern-brown-snake",
        "eastern-blue-tongue",
      ] as const
    ).flatMap((specimen) =>
      (
        [
          "hair-fur",
          "body-scales",
          "visible-limbs",
          "comparison-criterion",
        ] as const
      ).map((feature) => [
        `CLS-FEATURE-CELL:${specimen}:${feature}`,
        "CLS-FEATURE-CELL",
        `${specimen} ${feature}`,
        "Records one of the five curated evidence states in the editable matrix.",
      ]),
    ),
    [
      "CLS-MATRIX-SUBMIT:matrix-check",
      "CLS-MATRIX-SUBMIT",
      "Check evidence matrix",
      "Validates the whole matrix against curated evidence and evidence limits.",
    ],
    [
      "CLS-MATRIX-SUBMIT:conclusion",
      "CLS-MATRIX-SUBMIT",
      "Evidence-limited conclusion",
      "Records a cautious within-and-between structural comparison conclusion.",
    ],
    [
      "CLS-MATRIX-SUBMIT:uncertainty",
      "CLS-MATRIX-SUBMIT",
      "Uncertainty or limit",
      "Records unknown/not visible or uncertain evidence limits.",
    ],
    [
      "CLS-MATRIX-SUBMIT:complete-check",
      "CLS-MATRIX-SUBMIT",
      "Check complete comparison",
      "Validates the complete structural-comparison response before saving.",
    ],
    [
      "CLS-MATRIX-SUBMIT:save",
      "CLS-MATRIX-SUBMIT",
      "Save structural-comparison record",
      "Saves one valid anonymous structural-comparison record.",
    ],
    [
      "CLS-MATRIX-SUBMIT:reset",
      "CLS-MATRIX-SUBMIT",
      "Reset this comparison",
      "Clears unsaved comparison work while preserving saved evidence.",
    ],
    [
      "CLS-MATRIX-SUBMIT:export",
      "CLS-MATRIX-SUBMIT",
      "Export anonymous classification evidence",
      "Downloads anonymous saved classification evidence.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/classify/compare" as const,
    handler: "classification-compare-workspace",
    keyboard:
      "Native select, radio, textarea and button keys; the evidence viewer is a semantic table and text notes.",
    browserTest: "classification-compare.spec.ts:comparison route controls",
    nonVisualPath: true as const,
  }));
}

/** Dynamic IDs emitted only after Add structured node; the initial DOM is listed exactly below. */
export const keyAddedNodeControlIdPatterns = [
  /^KEY-BUILDER-EDIT:node-[a-z0-9-]+:feature$/,
  /^KEY-BUILDER-EDIT:node-[a-z0-9-]+-(?:hair-fur|scales):(?:value|statement|target)$/,
  /^KEY-BUILDER-DELETE:node-[a-z0-9-]+$/,
] as const;

export function isDeclaredAddedNodeControlId(controlId: string): boolean {
  return keyAddedNodeControlIdPatterns.some((pattern) =>
    pattern.test(controlId),
  );
}

function classificationKeyControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    [
      "KEY-SET:kangaroo",
      "KEY-SET",
      "Use Eastern grey kangaroo",
      "Starts a key path for the declared teaching specimen.",
    ],
    [
      "KEY-SET:brown-snake",
      "KEY-SET",
      "Use Eastern brown snake",
      "Starts a key path for the declared teaching specimen.",
    ],
    [
      "KEY-SET:blue-tongue",
      "KEY-SET",
      "Use Eastern blue-tongue lizard",
      "Starts a key path for the declared teaching specimen.",
    ],
    [
      "KEY-SET:wombat",
      "KEY-SET",
      "Use Common wombat",
      "Starts a key path for the declared teaching specimen.",
    ],
    [
      "KEY-CHOICE:start-hair",
      "KEY-CHOICE",
      "The supplied record describes hair/fur",
      "Chooses the hair/fur record alternative.",
    ],
    [
      "KEY-CHOICE:start-scales",
      "KEY-CHOICE",
      "The supplied record describes body scales",
      "Chooses the scales record alternative.",
    ],
    [
      "KEY-CHOICE:mammal-hind",
      "KEY-CHOICE",
      "The supplied record describes hind legs larger than forelimbs",
      "Chooses the kangaroo leg-form alternative.",
    ],
    [
      "KEY-CHOICE:mammal-stubby",
      "KEY-CHOICE",
      "The supplied record describes short, stubby powerful legs",
      "Chooses the wombat leg-form alternative.",
    ],
    [
      "KEY-CHOICE:reptile-four",
      "KEY-CHOICE",
      "The supplied record describes four side limbs",
      "Chooses the lizard limb alternative.",
    ],
    [
      "KEY-CHOICE:reptile-none",
      "KEY-CHOICE",
      "The supplied record describes no limbs",
      "Chooses the snake limb alternative.",
    ],
    [
      "KEY-BACK",
      "KEY-BACK",
      "Backtrack and repair",
      "Returns to the previous couplet so an observation can be repaired.",
    ],
    [
      "KEY-RESTART",
      "KEY-RESTART",
      "Restart path",
      "Restarts the selected specimen at the first couplet.",
    ],
    [
      "KEY-FEATURE-COMPARE",
      "KEY-FEATURE-COMPARE",
      "Compare supplied evidence",
      "Moves to the semantic supplied-evidence records.",
    ],
    ["KEY-VIEWER:focus", "KEY-VIEWER", "Focus specimen", "Changes the focused schematic and its semantic feature row."],
    ["KEY-VIEWER:compare", "KEY-VIEWER", "Comparison specimen", "Changes the side-by-side comparison schematic and semantic feature row."],
    ["KEY-VIEWER:zoom-out", "KEY-VIEWER", "Zoom out", "Reduces schematic magnification without changing evidence."],
    ["KEY-VIEWER:zoom-in", "KEY-VIEWER", "Zoom in", "Increases schematic magnification without changing evidence."],
    [
      "KEY-BUILDER-ADD",
      "KEY-BUILDER-ADD",
      "Add structured node",
      "Adds a node with exactly two structured alternatives.",
    ],
    [
      "KEY-BUILDER-RESET",
      "KEY-BUILDER-RESET",
      "Reset builder",
      "Restores the supplied valid graph without deleting saved evidence.",
    ],
    [
      "KEY-VALIDATE",
      "KEY-VALIDATE",
      "Validate graph structure",
      "Runs strict node-by-node graph validation.",
    ],
    [
      "KEY-RUN-ALL",
      "KEY-RUN-ALL",
      "Run all declared specimens",
      "Deterministically validates every declared fixture.",
    ],
    [
      "KEY-SUBMIT:path",
      "KEY-SUBMIT",
      "Save checked path",
      "Saves a repaired, correct interpreter path.",
    ],
    [
      "KEY-SUBMIT:graph",
      "KEY-SUBMIT",
      "Save valid key graph",
      "Saves only a graph with a passing run-all report.",
    ],
    [
      "KEY-EXPORT",
      "KEY-EXPORT",
      "Export anonymous classification evidence",
      "Downloads saved local classification evidence.",
    ],
  ] as const;
  const editEntries = INTERPRETER_KEY.nodes.flatMap(
    (node) =>
      [
        [
          `KEY-BUILDER-EDIT:${node.id}:feature`,
          "KEY-BUILDER-EDIT",
          `Edit ${node.id} feature`,
          "Selects the supplied observable feature for a node.",
        ],
        ...node.alternatives.flatMap((alternative) => [
          [
            `KEY-BUILDER-EDIT:${alternative.id}:value`,
            "KEY-BUILDER-EDIT",
            `Edit ${alternative.id} value`,
            "Selects one supplied categorical alternative.",
          ],
          [
            `KEY-BUILDER-EDIT:${alternative.id}:statement`,
            "KEY-BUILDER-EDIT",
            `Edit ${alternative.id} statement`,
            "Edits the observable alternative statement.",
          ],
          [
            `KEY-BUILDER-EDIT:${alternative.id}:target`,
            "KEY-BUILDER-EDIT",
            `Edit ${alternative.id} target`,
            "Selects a node or declared specimen target.",
          ],
        ]),
        ...(node.id === INTERPRETER_KEY.rootId
          ? []
          : [
              [
                `KEY-BUILDER-DELETE:${node.id}`,
                "KEY-BUILDER-DELETE",
                `Delete node ${node.id}`,
                "Deletes the non-root node and makes its incoming paths invalid until repaired.",
              ],
            ]),
      ] as const,
  );
  return [...entries, ...editEntries].map(
    ([controlId, familyId, accessibleName, effect]) => ({
      controlId,
      familyId,
      accessibleName,
      effect,
      route: "/classify/keys" as const,
      handler: "classification-key-workspace",
      keyboard:
        "Native radio, select, text field and button keys; supplied evidence and validation report are semantic text.",
      browserTest: "classification-keys.spec.ts:key route controls",
      nonVisualPath: true as const,
    }),
  );
}

function classificationTaxonomyControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...(
      [
        "eastern-grey-kangaroo",
        "common-wombat",
        "eastern-blue-tongue",
        "eastern-brown-snake",
      ] as const
    ).map((id) => [
      `TAXON-SELECT:${id}`,
      "TAXON-SELECT",
      `Use ${id.replaceAll("-", " ")}`,
      "Selects one directly sourced teaching taxon and its trace path.",
    ]),
    ...(
      [
        "kingdom",
        "phylum",
        "class",
        "order",
        "family",
        "genus",
        "species",
      ] as const
    ).map((rank) => [
      `TAXON-RANK:${rank}`,
      "TAXON-RANK",
      `${rank[0]!.toUpperCase()}${rank.slice(1)} rank`,
      `Selects the ${rank} value in the exact seven-rank path.`,
    ]),
    [
      "BINOMIAL-INPUT",
      "BINOMIAL-INPUT",
      "Full scientific name",
      "Records the unformatted two-word input for strict assessment.",
    ],
    [
      "TAXONOMY-CHECK",
      "TAXONOMY-CHECK",
      "Check complete path and name",
      "Validates every rank and scientific-name convention and records correction history.",
    ],
    [
      "TAXONOMY-SAVE",
      "TAXONOMY-SAVE",
      "Save checked taxonomy evidence",
      "Revalidates then appends anonymous taxonomy evidence.",
    ],
    [
      "TAXONOMY-RESET",
      "TAXONOMY-RESET",
      "Reset unsaved taxonomy work",
      "Clears only unsaved rank, name and correction-history state.",
    ],
    [
      "TAXONOMY-EXPORT",
      "TAXONOMY-EXPORT",
      "Export anonymous classification evidence",
      "Downloads the strict shared classification evidence envelope.",
    ],
    [
      "TAXONOMY-DELETE",
      "TAXONOMY-DELETE",
      "Delete saved taxonomy evidence",
      "Deletes only taxonomy records after named confirmation.",
    ],
    [
      "TAXON-PAIR:second",
      "TAXON-PAIR",
      "Second organism for taxonomy comparison",
      "Selects a second audited taxon and reports its lowest shared required rank and source-scoped feature comparison.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/classify/taxonomy" as const,
    handler: "classification-taxonomy-workspace",
    keyboard:
      "Native radio, select, text, details, button and dialog keys; the hierarchy is semantic text.",
    browserTest: "classification-taxonomy.spec.ts:taxonomy route controls",
    nonVisualPath: true as const,
  }));
}

function dossierControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    ...[
      "orient",
      "identity",
      "living",
      "cells",
      "habitat",
      "synthesise",
      "sources",
    ].map((step) => [`DOSSIER-RHYTHM:${step}`, `${step} dossier step`]),
    ...[
      "cellular-organisation",
      "energy-use",
      "response",
      "growth-development",
      "reproduction-life-cycle",
      "waste-removal",
      "regulation",
      "movement",
    ].flatMap((id) => [
      [`DOSSIER-SOURCE:${id}`, `${id} selected source`],
      [`DOSSIER-REASON:${id}`, `${id} reasoning`],
    ]),
    ["DOSSIER-CELLS:connection", "Animal cell and respiration connection"],
    ["DOSSIER-CELLS:limitation", "Cell connection limitation"],
    ["DOSSIER-HABITAT:explanation", "Habitat and adaptation explanation"],
    ["DOSSIER-HABITAT:limitation", "Habitat adaptation limitation"],
    ...[
      "australian-museum-eastern-grey",
      "afd-macropus-giganteus",
      "openstax-cell-theory",
      "openstax-eukaryotic-cell",
      "openstax-respiration",
      "openstax-homeostasis",
      "openstax-nitrogenous-wastes",
    ].map((id) => [`DOSSIER-SYNTHESIS-SOURCE:${id}`, `${id} synthesis source`]),
    ["DOSSIER-SYNTHESIS:text", "Final dossier synthesis"],
    ["DOSSIER-CHECK", "Check dossier"],
    ["DOSSIER-SAVE", "Save anonymous dossier evidence"],
    ["DOSSIER-EXPORT", "Export dossier evidence"],
    ["DOSSIER-RESET", "Reset unsaved dossier"],
  ] as unknown as readonly (readonly [string, string])[];
  return entries.map(([controlId, accessibleName]) => ({
    controlId,
    familyId: controlId.startsWith("DOSSIER-SYNTHESIS-SOURCE:")
      ? "DOSSIER-SYNTHESIS"
      : controlId.split(":")[0]!,
    route: "/dossier" as const,
    accessibleName,
    effect:
      "Operates the deterministic organism dossier and its annotated evidence-scope diagram.",
    handler: "kangaroo-dossier-workspace",
    keyboard: "Native link, select, checkbox, textarea and button keys.",
    browserTest: "dossier.spec.ts:route controls",
    nonVisualPath: true as const,
  }));
}

function practiceControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    [
      "PRACTICE-MODE:diagnostic",
      "PRACTICE-MODE",
      "Diagnostic",
      "Selects the fixed cross-outcome diagnostic sample.",
    ],
    [
      "PRACTICE-MODE:guided",
      "PRACTICE-MODE",
      "Guided",
      "Selects outcome-focused local practice.",
    ],
    [
      "PRACTICE-MODE:checkpoint",
      "PRACTICE-MODE",
      "Checkpoint",
      "Selects local practice-ready guidance without mastery or evidence claims.",
    ],
    [
      "PRACTICE-OUTCOME",
      "PRACTICE-OUTCOME",
      "Released outcome",
      "Selects one implemented automated-practice outcome.",
    ],
    [
      "PRACTICE-ANSWER:correct",
      "PRACTICE-ANSWER",
      "Correct response",
      "Selects the released correct response.",
    ],
    [
      "PRACTICE-ANSWER:distractor-1",
      "PRACTICE-ANSWER",
      "First distractor",
      "Selects and explains the first released misconception response.",
    ],
    [
      "PRACTICE-ANSWER:distractor-2",
      "PRACTICE-ANSWER",
      "Second distractor",
      "Selects and explains the second released misconception response.",
    ],
    [
      "PRACTICE-CHECK",
      "PRACTICE-CHECK",
      "Check answer",
      "Records one local practice attempt and shows constrained feedback.",
    ],
    [
      "PRACTICE-NEXT",
      "PRACTICE-NEXT",
      "Next question",
      "Moves to the next fixed or selected-outcome local question.",
    ],
    [
      "PRACTICE-HELP:prompt",
      "PRACTICE-HELP",
      "Show prompt",
      "Shows the always-available prompt support.",
    ],
    [
      "PRACTICE-HELP:hint",
      "PRACTICE-HELP",
      "Show hint",
      "Shows the hint after one saved local attempt.",
    ],
    [
      "PRACTICE-HELP:worked",
      "PRACTICE-HELP",
      "Show worked reasoning",
      "Shows worked reasoning after two saved local attempts and discloses that it is not Progress evidence.",
    ],
    [
      "PRACTICE-RESET",
      "PRACTICE-RESET",
      "Reset current view",
      "Clears only current draft, feedback and visible help.",
    ],
    [
      "PRACTICE-DELETE",
      "PRACTICE-DELETE",
      "Delete saved practice attempts",
      "Opens named confirmation before deleting local practice attempts.",
    ],
    [
      "PRACTICE-DELETE:keep",
      "PRACTICE-DELETE",
      "Keep attempts",
      "Closes deletion confirmation without changing saved local practice attempts.",
    ],
    [
      "PRACTICE-DELETE:confirm",
      "PRACTICE-DELETE",
      "Delete attempts",
      "Deletes only saved local practice attempts after confirmation.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/practice" as const,
    handler: "practice-workspace",
    keyboard:
      "Native radio, select, radio-response, button and dialog keys; all questions are text-selected responses.",
    browserTest: "practice.spec.ts:practice route controls",
    nonVisualPath: true as const,
  }));
}

function masteryControlEntries(): readonly ControlManifestEntry[] {
  const entries = [
    [
      "MASTER-START",
      "MASTER-START",
      "Start mastery challenge",
      "Starts the fixed local-only validated challenge.",
    ],
    [
      "MASTER-ANSWER:option-1",
      "MASTER-ANSWER",
      "First challenge response",
      "Selects a response for the active deterministic template after its released semantic evidence model, where applicable.",
    ],
    [
      "MASTER-ANSWER:option-2",
      "MASTER-ANSWER",
      "Second challenge response",
      "Selects a response for the active deterministic template after its released semantic evidence model, where applicable.",
    ],
    [
      "MASTER-ANSWER:option-3",
      "MASTER-ANSWER",
      "Third challenge response",
      "Selects a response for the active deterministic template after its released semantic evidence model, where applicable.",
    ],
    [
      "MASTER-ANSWER:option-4",
      "MASTER-ANSWER",
      "Fourth challenge response",
      "Selects a response for the active deterministic template after its released semantic evidence model, where applicable.",
    ],
    [
      "MASTER-ANSWER:option-5",
      "MASTER-ANSWER",
      "Fifth challenge response",
      "Selects a response for the active deterministic template after its released semantic evidence model, where applicable.",
    ],
    [
      "MASTER-ANSWER:text",
      "MASTER-ANSWER",
      "Your precise response",
      "Types a bounded text response after a released explanation-response frame.",
    ],
    [
      "MASTER-ANSWER:order",
      "MASTER-ANSWER",
      "Next item",
      "Selects the next item for a keyboard-operable sequence.",
    ],
    [
      "MASTER-ORDER:add",
      "MASTER-ORDER",
      "Add to sequence",
      "Adds the selected released item to the sequence.",
    ],
    [
      "MASTER-CHECK",
      "MASTER-CHECK",
      "Check response",
      "Grades the active local template with deterministic feedback, selected-response explanation and a current-tab summary only.",
    ],
    [
      "MASTER-NEXT",
      "MASTER-NEXT",
      "Next question",
      "Moves to the next fixed bank template, clears the current draft and retains only the transient current-tab summary.",
    ],
    [
      "MASTER-HELP:prompt",
      "MASTER-HELP",
      "Show prompt",
      "Shows the always-available challenge prompt support.",
    ],
    [
      "MASTER-HELP:hint",
      "MASTER-HELP",
      "Show hint",
      "Shows a hint after one local attempt.",
    ],
    [
      "MASTER-HELP:worked",
      "MASTER-HELP",
      "Show worked reasoning",
      "Shows worked reasoning after two local attempts.",
    ],
  ] as const;
  return entries.map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/mastery" as const,
    handler: "mastery-workspace",
    keyboard: "Native button, radio, checkbox, select and text-input keys.",
    browserTest: "mastery.spec.ts:local challenge controls",
    nonVisualPath: true as const,
  }));
}

function exploreControlEntries(): readonly ControlManifestEntry[] {
  const openings = [
    ["cells-theory-scale", "Cell theory"],
    ["cells-compare", "Cell comparison"],
    ["cells-organelles", "Organelle functions"],
    ["cells-processes", "Cellular processes"],
    ["cells-specialisation", "Specialised cells"],
    ["cells-organisation", "Cellular organisation"],
    ["microscope", "Microscope"],
    ["microscope-drawing", "Scientific drawing"],
    ["investigations-prepared-slides", "Prepared slides"],
    ["living-evidence", "Evidence for life"],
    ["classify-purpose", "Why classification?"],
    ["classify-compare", "Feature comparison"],
    ["classify-keys", "Dichotomous keys"],
    ["classify-taxonomy", "Taxonomy"],
    ["habitat-investigate", "Lake Illawarra habitat"],
    ["dossier", "Kangaroo dossier"],
    ["practice", "Practice"],
    ["mastery", "Mastery challenge"],
  ] as const;
  return [
    [
      "EXPLORE-FILTER:activities",
      "EXPLORE-FILTER",
      "Topic",
      "Filters the released route index without introducing unpublished routes.",
    ],
    [
      "GLOSSARY-SEARCH",
      "GLOSSARY-SEARCH",
      "Search glossary",
      "Filters the released, source-scoped glossary terms by typed text.",
    ],
    [
      "GLOSSARY-FILTER",
      "GLOSSARY-FILTER",
      "Glossary topic",
      "Filters the released glossary by topic.",
    ],
    ...openings.map(
      ([suffix, label]) =>
        [
          `EXPLORE-OPEN:${suffix}`,
          "EXPLORE-OPEN",
          `Open ${label}`,
          `Navigates to the released ${label} route.`,
        ] as const,
    ),
  ].map(([controlId, familyId, accessibleName, effect]) => ({
    controlId,
    familyId,
    accessibleName,
    effect,
    route: "/explore" as const,
    handler: "explore-workspace",
    keyboard: "Tab, then Enter; native select and search keys where applicable",
    browserTest: "explore.spec.ts:explore and glossary controls",
    nonVisualPath: true,
  }));
}
