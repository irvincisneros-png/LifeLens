import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DOSSIER, DOSSIER_ORGANISM_ID, DOSSIER_PROVENANCE_SHA256, DOSSIER_SOURCES, assessDossier, dossierFingerprint, emptyDossierDraft, isDossierResponse, type DossierDraft } from "@/src/science/dossier/kangaroo-dossier-engine";
import { taxonById } from "@/src/science/classification/taxonomy-engine";

describe("eastern grey kangaroo dossier contract", () => {
  it("pins the existing exact taxonomy record and provenance-labelled code-native visual", () => {
    const taxon = taxonById(DOSSIER_ORGANISM_ID);
    expect(DOSSIER_PROVENANCE_SHA256).toMatch(/^[a-f0-9]{64}$/);
    expect(DOSSIER.organism.scientificName).toBe(taxon?.acceptedScientificName);
    expect(DOSSIER.organism.taxonomy).toEqual(taxon?.rankPath);
    expect(DOSSIER.visual).toMatchObject({ mode: "code-native-svg", status: "valid" });
    expect(DOSSIER.visual.rights).toMatch(/Original LifeLens/i);
    expect(DOSSIER.visual.note).toMatch(/not a photograph/i);
    expect(DOSSIER_SOURCES.map((source) => source.id)).toContain("australian-museum-eastern-grey");
    const bytes = readFileSync("src/data/kangaroo-dossier-provenance.json");
    const sidecar = readFileSync("src/data/kangaroo-dossier-provenance.sha256", "utf8").trim();
    const hash = createHash("sha256").update(bytes).digest("hex");
    expect(hash).toBe(DOSSIER_PROVENANCE_SHA256);
    expect(sidecar).toBe(`${hash}  kangaroo-dossier-provenance.json`);
  });

  it("rejects incomplete, unknown-source and extra-key dossier responses defensively", () => {
    const empty = emptyDossierDraft();
    expect(assessDossier(empty).ok).toBe(false);
    expect(assessDossier({ ...empty, unexpected: true }).issues).toContain("structure");
    const forged = { ...empty, characteristics: { ...empty.characteristics, movement: { sourceId: "unknown-source", reasoning: "Movement can occur, but movement alone is not enough evidence for life." } } };
    expect(assessDossier(forged).ok).toBe(false);
    expect(isDossierResponse(forged)).toBe(false);
  });

  it("rejects unrelated filler, category/source swaps, scope laundering and unsupported tendon mechanisms", () => {
    const valid = validDraft();
    expect(assessDossier(valid)).toMatchObject({ ok: true });

    const filler = { ...valid, characteristics: { ...valid.characteristics, response: { sourceId: "australian-museum-eastern-grey", reasoning: "This sentence is long enough but only talks about taxonomy, labels and unrelated facts without evidence." } } };
    expect(assessDossier(filler).issues).toContain("characteristic-semantic:response");

    const swapped = { ...valid, characteristics: { ...valid.characteristics, movement: { sourceId: "openstax-homeostasis", reasoning: "Mammal-general regulation is not direct, but this movement explanation uses hopping and legs." } } };
    expect(assessDossier(swapped).issues).toContain("characteristic:movement");

    const scopeLaundered = { ...valid, characteristics: { ...valid.characteristics, "waste-removal": { sourceId: "openstax-nitrogenous-wastes", reasoning: "Mammals convert ammonia to urea and remove nitrogenous waste from the body." } } };
    expect(assessDossier(scopeLaundered).issues).toContain("characteristic-scope:waste-removal");

    const nonSequitur = { ...valid, habitatAdaptation: "In woodland and forest habitat, leg tendons help a kangaroo detect prey while fast hopping. This long explanation mentions movement but gives a detection mechanism unrelated to the Australian Museum description and does not show sprung-rope propulsion." };
    expect(assessDossier(nonSequitur).issues).toContain("adaptation");

    const unrelatedSynthesis = { ...valid, synthesis: "This long source-selected conclusion discusses astronomy, rocks, weather maps, laboratory glassware and classroom routines. It says uncertainty is important and cannot prove every broad statement, but it never names the audited organism or any organism-specific habitat, diet, joey or tendon evidence despite having valid selected sources." };
    expect(assessDossier(unrelatedSynthesis).issues).toContain("synthesis");
  });

  it("canonicalises object-key order in the dossier fingerprint", () => {
    const first = { b: 2, a: { z: 3, y: 4 } } as never;
    const second = { a: { y: 4, z: 3 }, b: 2 } as never;
    expect(dossierFingerprint(first)).toBe(dossierFingerprint(second));
  });
});

function validDraft(): DossierDraft {
  return {
    characteristics: {
      "cellular-organisation": { sourceId: "openstax-cell-theory", reasoning: "General biology explains that an animal is organised from cells; this is not a direct observation of one eastern grey kangaroo." },
      "energy-use": { sourceId: "australian-museum-eastern-grey", reasoning: "The organism-specific source describes a herbivorous diet, so food provides material and energy for the animal's activities." },
      response: { sourceId: "australian-museum-eastern-grey", reasoning: "The organism-specific behaviour account says kangaroos rest in shade and later graze, describing a response to daily conditions." },
      "growth-development": { sourceId: "australian-museum-eastern-grey", reasoning: "The organism-specific source describes a joey developing in the pouch and becoming independent as it grows." },
      "reproduction-life-cycle": { sourceId: "australian-museum-eastern-grey", reasoning: "The species account describes breeding, mating and a newborn joey, which are stages in its reproduction and life cycle." },
      "waste-removal": { sourceId: "openstax-nitrogenous-wastes", reasoning: "Mammal-general biology says mammals convert ammonia to urea for waste removal; this is not a direct observation of this species." },
      regulation: { sourceId: "openstax-homeostasis", reasoning: "Mammal-general homeostasis describes regulation of internal conditions; this is not a direct observation of an eastern grey kangaroo." },
      movement: { sourceId: "australian-museum-eastern-grey", reasoning: "The organism-specific source describes hopping movement and leg tendons, while movement remains only one category of living evidence." },
    },
    cellConnection: "Animal bodies are made from eukaryotic cells, and cellular respiration in cells transfers energy from food molecules for activities. This is general biology context, not a direct observation of the cells of one eastern grey kangaroo, so it connects rather than proves a species-specific measurement.",
    cellLimitation: "This is a general-biology connection, not direct observation of an individual kangaroo or a measurement of its cells.",
    habitatAdaptation: "The Australian Museum describes habitats from semi-arid mallee scrub through woodland, farmland with remnant vegetation and forest, with a tendency to favour denser scrub and forest. In fast hopping, leg tendons act like sprung ropes and help propel the animal with minimum effort; this links the stated feature, fast-movement condition and mechanism without claiming intention.",
    habitatLimitation: "The source does not measure tendon force, energy cost or speed for one individual kangaroo in a particular habitat, so this mechanism remains limited.",
    synthesis: "Eastern grey kangaroos are classified as Macropus giganteus in the Australian Faunal Directory, while the Australian Museum supplies organism-specific habitat, diet, development and tendon-movement evidence. OpenStax gives mammal-general and general-biology context for regulation, nitrogenous waste and respiration. Together these sources support several living characteristics, but the general sources do not directly observe this species and the habitat source cannot measure every individual, so the conclusion remains uncertain at that individual level.",
    synthesisSourceIds: ["australian-museum-eastern-grey", "afd-macropus-giganteus", "openstax-homeostasis", "openstax-respiration"],
  };
}
