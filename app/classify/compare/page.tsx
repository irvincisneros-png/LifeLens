import type { Metadata } from "next";
import { ClassificationCompareWorkspace } from "@/src/components/ClassificationCompareWorkspace";

export const metadata: Metadata = {
  title: "Compare structural features",
  description: "Build an evidence-limited matrix to compare structural features within and between teaching groups.",
};

export default function ClassificationComparePage() {
  return <ClassificationCompareWorkspace />;
}
