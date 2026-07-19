import { describe, expect, it } from "vitest";
import {
  EXPLORE_ENTRIES,
  exploreEntriesFor,
  validateExploreCatalogue,
} from "@/src/explore/explore-catalogue";
import {
  GLOSSARY_SOURCES,
  GLOSSARY_TERMS,
  glossaryTermsFor,
  validateGlossary,
} from "@/src/explore/source-glossary";

describe("Stage 6 explore and source-scoped glossary", () => {
  it("indexes only released routes with bounded route context", () => {
    expect(validateExploreCatalogue(EXPLORE_ENTRIES)).toEqual([]);
    expect(exploreEntriesFor("Cells").every((entry) => entry.topic === "Cells")).toBe(true);
    expect(EXPLORE_ENTRIES.some((entry) => entry.path.includes("cultural"))).toBe(false);
    expect(EXPLORE_ENTRIES.map((entry) => String(entry.path))).not.toContain("/explore");
  });

  it("keeps every glossary definition attached to a registered versioned source", () => {
    expect(validateGlossary(GLOSSARY_TERMS)).toEqual([]);
    expect(GLOSSARY_SOURCES.every((source) => source.sourceVersion.length > 0)).toBe(true);
    expect(glossaryTermsFor("mitochond", "All").map((entry) => entry.id)).toEqual(["mitochondria"]);
    expect(glossaryTermsFor("", "Habitat").map((entry) => entry.id)).toEqual(["estuary", "pneumatophores"]);
  });

  it("rejects unknown sources, weak definitions and deferred cultural material", () => {
    const unknownSource = structuredClone(GLOSSARY_TERMS) as unknown as { sourceId: string }[];
    unknownSource[0]!.sourceId = "not-registered";
    expect(validateGlossary(unknownSource)).toContain("Glossary term cell has no registered source/version.");
    const deferred = structuredClone(GLOSSARY_TERMS) as unknown as { definition: string }[];
    deferred[0]!.definition = "An Indigenous classification explanation that should not be released.";
    expect(validateGlossary(deferred)).toContain("Deferred 3.1.7 content cannot enter the glossary.");
  });
});
