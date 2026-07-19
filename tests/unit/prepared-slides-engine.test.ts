import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { PREPARED_SLIDES_CONFIG_FILE_SHA256, PREPARED_SLIDES_CONFIG_SHA256, createPreparedSlidesRecord, isPreparedSlidesRecord, preparedSlidesConfigIntegrity, validatePreparedSlidesResponse, type PreparedSlidesResponse } from "@/src/science/cells/prepared-slides-engine";

const response: PreparedSlidesResponse = {
  configSha256: PREPARED_SLIDES_CONFIG_SHA256,
  localGroupLabel: "Wednesday practical group",
  sessionLabel: "Set B session",
  procedureReference: "Teacher practical card PS-2",
  aim: "Compare visible organisation in the two prepared-slide categories.",
  variables: { compared: "Visible tissue organisation", controlledConditions: "The same locally set viewing conditions where possible" },
  methodRecord: "Record observations from the two released prepared-slide categories using the local practical sequence.",
  safetyRecord: "Follow the locally supplied school safety directions for the microscope and prepared slides.",
  observations: [
    { categoryId: "animal-epithelial", visibility: "observed", magnificationOrScale: "100×", text: "A sheet of closely arranged cells showed darker internal regions and clear boundaries." },
    { categoryId: "plant-conducting-tissue", visibility: "observed", magnificationOrScale: "100×", text: "Repeating tube-like spaces and thicker walls were visible across the tissue section." },
  ],
  drawings: [
    { categoryId: "animal-epithelial", title: "Animal epithelial prepared slide", features: ["cells in a sheet or layer", "cell boundaries"], note: "Labelled boundary and internal regions.", magnificationOrScale: "100×" },
    { categoryId: "plant-conducting-tissue", title: "Plant conducting tissue section", features: ["tube-like spaces or vessels", "thicker cell walls"], note: "Labelled vessel spaces and thicker walls.", magnificationOrScale: "100×" },
  ],
  comparison: { text: "Both preparations showed repeated cells, whereas the plant section showed tube-like spaces.", limitations: "This comparison is limited to the viewed prepared sections and fields." },
  conclusion: { text: "The recorded observations suggest that the two prepared categories have different visible tissue patterns.", limitations: "This conclusion is limited to these prepared-slide views and recorded conditions." },
};

describe("prepared-slide practical record", () => {
  it("pins and verifies the released configuration and exact config bytes", () => {
    expect(preparedSlidesConfigIntegrity()).toBe(true);
    const declared = readFileSync("src/data/prepared-slides-config.sha256", "utf8").trim().split(/\s+/)[0];
    expect(declared).toBe(PREPARED_SLIDES_CONFIG_FILE_SHA256);
    expect(createHash("sha256").update(readFileSync("src/data/prepared-slides-config.json")).digest("hex")).toBe(PREPARED_SLIDES_CONFIG_FILE_SHA256);
  });
  it("accepts a complete record but never creates an app verification field", () => {
    expect(validatePreparedSlidesResponse(response)).toEqual([]);
    const record = createPreparedSlidesRecord(response, new Date("2026-07-18T00:00:00.000Z"));
    expect(isPreparedSlidesRecord(record, new Date("2026-07-18T00:00:01.000Z"))).toBe(true);
    expect(Object.keys(record)).not.toContain("verified");
  });
  it("rejects not-visible-as-absence language and a changed config hash", () => {
    expect(validatePreparedSlidesResponse({ ...response, observations: [{ ...response.observations[0], text: "The feature was not visible, therefore it was absent." }, response.observations[1]] }).join(" ")).toMatch(/absence/i);
    expect(validatePreparedSlidesResponse({ ...response, observations: [{ ...response.observations[0], visibility: "not-visible", text: "The feature was not visible in this field at the recorded magnification." }, response.observations[1]] })).toEqual([]);
    expect(validatePreparedSlidesResponse({ ...response, configSha256: "sha256:bad" }).join(" ")).toMatch(/tampered/);
    expect(validatePreparedSlidesResponse({ ...response, observations: [{ ...response.observations[0], visibility: "not-visible", text: "Cell walls are absent." }, response.observations[1]] }).join(" ")).toMatch(/absence/i);
    expect(validatePreparedSlidesResponse({ ...response, observations: [{ ...response.observations[0], magnificationOrScale: "approved scale: culture onion sample" }, response.observations[1]] }).join(" ")).toMatch(/unsafe/i);
    expect(validatePreparedSlidesResponse({ ...response, drawings: [{ ...response.drawings[0], title: "Not visible therefore absent" }, response.drawings[1]] }).join(" ")).toMatch(/absence/i);
  });
});
