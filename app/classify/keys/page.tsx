import type { Metadata } from "next";
import { ClassificationKeysWorkspace } from "@/src/components/ClassificationKeysWorkspace";

export const metadata: Metadata = { title: "Dichotomous keys", description: "Interpret and build a validated dichotomous key for a bounded Australian teaching set." };
export default function ClassificationKeysPage() { return <ClassificationKeysWorkspace />; }
