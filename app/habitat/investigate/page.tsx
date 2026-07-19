import type { Metadata } from "next";
import { HabitatInvestigationWorkspace } from "@/src/components/HabitatInvestigationWorkspace";

export const metadata: Metadata = { title: "Lake Illawarra habitat investigation", description: "A sourced Lake Illawarra adaptation investigation and cautious scientific report." };
export default function HabitatInvestigationPage() { return <HabitatInvestigationWorkspace />; }
