import { describe, expect, it } from "vitest";
import {
  addLabelLine,
  addOutlinePoint,
  addStructuredFeature,
  eraseNearestPoint,
  labelLinesCross,
  moveDrawingCursor,
  pointerToDrawingPoint,
} from "@/src/science/drawing/engine";
import { microscopeSlides } from "@/src/data/microscope-assets";
import { createEvidenceRecord, outcomeStatus, validateDrawing } from "@/src/investigations/microscope-evidence";

describe("scientific drawing engine", () => {
  it("maps pointer and keyboard centre actions to identical scientific coordinates", () => {
    const pointer = pointerToDrawingPoint(150, 100, { left: 50, top: 50, width: 200, height: 100 });
    const keyboard = moveDrawingCursor({ x: 0.2, y: 0.8 }, "Home").value;
    expect(pointer).toEqual({ x: 0.5, y: 0.5 });
    expect(keyboard).toEqual(pointer);
    expect(addOutlinePoint([], pointer).value).toEqual(addOutlinePoint([], keyboard).value);
  });

  it("rejects non-finite/out-of-range points and bounds erase to a nearby point", () => {
    const original = [{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.8 }] as const;
    expect(addOutlinePoint(original, { x: Number.NaN, y: 0.5 }).changed).toBe(false);
    expect(addOutlinePoint(original, { x: 1.2, y: 0.5 }).changed).toBe(false);
    expect(eraseNearestPoint(original, { x: 0.5, y: 0.5 }).changed).toBe(false);
    expect(eraseNearestPoint(original, { x: 0.21, y: 0.2 }).value).toEqual([{ x: 0.8, y: 0.8 }]);
  });

  it("accepts only reviewed observable structured features", () => {
    const allowed = ["Cell boundaries"];
    expect(addStructuredFeature([], "Cell boundaries", allowed).value).toEqual(["Cell boundaries"]);
    expect(addStructuredFeature([], "mitochondria", allowed)).toMatchObject({ changed: false });
    expect(addStructuredFeature(["Cell boundaries"], "Cell boundaries", allowed)).toMatchObject({ changed: false });
  });

  it("detects and refuses crossing visual leader lines", () => {
    const upper = { feature: "A", anchor: { x: 0.3, y: 0.2 }, labelY: 0.8 };
    const lower = { feature: "B", anchor: { x: 0.3, y: 0.8 }, labelY: 0.2 };
    expect(labelLinesCross(upper, lower)).toBe(true);
    expect(addLabelLine([upper], lower, ["A", "B"])).toMatchObject({ changed: false });
    expect(addLabelLine([], { ...lower, labelY: 0.85 }, ["A", "B"])).toMatchObject({ changed: true });
  });

  it("validates total magnification or a calibrated scale without inventing scale", () => {
    const qualitative = microscopeSlides[4];
    const calibrated = microscopeSlides[5];
    const structured = {
      title: "Nanoflagellate scientific drawing",
      magnification: "",
      scaleMicrometres: "5 µm",
      labels: [calibrated.visibleFeatures[0]?.label ?? ""],
      labelLines: [],
      annotation: "A rounded cell outline is visible in the reviewed source.",
      uncertainty: "The scale reading and source resolution limit fine detail.",
      outlinePoints: [],
      structuredFeatures: [calibrated.visibleFeatures[0]?.label ?? ""],
    };
    expect(validateDrawing({ ...structured, slideId: calibrated.id }, calibrated)).toEqual([]);
    expect(validateDrawing({ ...structured, slideId: qualitative.id }, qualitative)).toContain("A µm scale can only be recorded from a calibrated reviewed source.");
  });

  it("rejects a title that identifies a different specimen", () => {
    const slide = microscopeSlides[4];
    const feature = slide.visibleFeatures[0]?.label ?? "";
    const response = {
      title: "Onion epidermis scientific drawing", slideId: slide.id, magnification: "40×", scaleMicrometres: "",
      labels: [feature], labelLines: [], annotation: "Several whole-cell forms are visible in the reviewed source.",
      uncertainty: "The source has no calibrated scale and limited resolution.", outlinePoints: [], structuredFeatures: [feature],
    };
    expect(validateDrawing(response, slide).join(" ")).toMatch(/title must identify.*Paramecium/i);
    expect(validateDrawing({ ...response, title: "Paramecium whole-cell observation" }, slide)).toEqual([]);
  });

  it("requires one non-crossing observable leader line per visual label", () => {
    const slide = microscopeSlides[4];
    const feature = slide.visibleFeatures[0]?.label ?? "";
    const visual = {
      title: "Paramecium scientific drawing",
      slideId: slide.id,
      magnification: "100×",
      scaleMicrometres: "",
      labels: [feature],
      annotation: "Several whole-cell forms are visible in the reviewed image.",
      uncertainty: "The source has no calibrated scale and limited resolution.",
      outlinePoints: [{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.2 }, { x: 0.8, y: 0.8 }, { x: 0.2, y: 0.8 }],
      structuredFeatures: [],
      labelLines: [{ feature, anchor: { x: 0.8, y: 0.5 }, labelY: 0.5 }],
    };
    expect(validateDrawing(visual, slide)).toEqual([]);
    expect(validateDrawing({ ...visual, labelLines: [] }, slide)).toContain("Every visual label needs one valid leader line.");
    expect(validateDrawing({ ...visual, labels: ["mitochondria"], labelLines: [{ ...visual.labelLines[0], feature: "mitochondria" }] }, slide).join(" ")).toMatch(/not supported/i);
  });

  it("requires valid drawings from distinct reviewed single-celled sources for secure evidence", () => {
    const paramecium = microscopeSlides[4];
    const nano = microscopeSlides[5];
    const responseFor = (slide: (typeof microscopeSlides)[number]) => ({
      title: `${slide.title} scientific drawing`, slideId: slide.id, magnification: "40×", scaleMicrometres: "",
      labels: [slide.visibleFeatures[0]?.label ?? ""], labelLines: [],
      annotation: "A reviewed whole-cell form is visible in this microscope source.",
      uncertainty: "The source resolution limits the detail supported by this drawing.",
      outlinePoints: [], structuredFeatures: [slide.visibleFeatures[0]?.label ?? ""],
    });
    const first = createEvidenceRecord({ outcome: "3.2.7", kind: "drawing", slideId: paramecium.id, sourceAssetIds: [paramecium.id], response: responseFor(paramecium) });
    const duplicate = createEvidenceRecord({ outcome: "3.2.7", kind: "drawing", slideId: paramecium.id, sourceAssetIds: [paramecium.id], response: responseFor(paramecium) });
    const distinct = createEvidenceRecord({ outcome: "3.2.7", kind: "drawing", slideId: nano.id, sourceAssetIds: [nano.id], response: responseFor(nano) });
    expect(outcomeStatus([first, duplicate], "3.2.7")).toBe("developing");
    expect(outcomeStatus([first, distinct], "3.2.7")).toBe("secure");
  });
});
