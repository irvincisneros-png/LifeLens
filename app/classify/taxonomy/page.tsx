import type { Metadata } from "next";
import { ClassificationTaxonomyWorkspace } from "@/src/components/ClassificationTaxonomyWorkspace";

export const metadata: Metadata = { title: "Taxonomy and scientific names", description: "Trace an audited seven-rank taxonomy path and construct a correctly formatted binomial scientific name." };
export default function ClassificationTaxonomyPage() { return <ClassificationTaxonomyWorkspace />; }
