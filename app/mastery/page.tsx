import type { Metadata } from "next";
import { MasteryWorkspace } from "@/src/components/MasteryWorkspace";

export const metadata: Metadata = {
  title: "Local mastery challenge",
  description:
    "A local-only Year 7 science challenge with validated fixed templates.",
};
export default function MasteryPage() {
  return <MasteryWorkspace />;
}
