import type { Metadata } from "next";
import { ClassificationPurposeWorkspace } from "@/src/components/ClassificationPurposeWorkspace";

export const metadata: Metadata = {
  title: "Why use classification?",
  description: "Organise a small collection and explain why shared, evidence-based classification matters.",
};

export default function ClassificationPurposePage() {
  return <ClassificationPurposeWorkspace />;
}
