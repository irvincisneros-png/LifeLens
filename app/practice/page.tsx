import type { Metadata } from "next";
import { PracticeWorkspace } from "@/src/components/PracticeWorkspace";

export const metadata: Metadata = {
  title: "Local practice",
  description: "Local-only Year 7 science practice questions with transparent scope and no Progress evidence.",
};

export default function PracticePage() { return <PracticeWorkspace />; }
