import type { Metadata } from "next";
import { LivingEvidenceWorkspace } from "@/src/components/LivingEvidenceWorkspace";

export const metadata: Metadata = { title: "Evidence for living things", description: "Sort 12 qualified living, once-living, never-living and boundary cases, then construct a sourced CER." };
export default function LivingEvidencePage() { return <LivingEvidenceWorkspace />; }
