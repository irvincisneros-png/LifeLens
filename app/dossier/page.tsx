import type { Metadata } from "next";
import { KangarooDossierWorkspace } from "@/src/components/KangarooDossierWorkspace";

export const metadata: Metadata = { title: "Eastern grey kangaroo dossier", description: "A source-scoped organism dossier with an annotated evidence-scope diagram for Macropus giganteus." };
export default function DossierPage() { return <KangarooDossierWorkspace />; }
