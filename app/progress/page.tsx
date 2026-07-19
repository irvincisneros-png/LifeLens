import type { Metadata } from "next";
import { ProgressWorkspace } from "@/src/components/ProgressWorkspace";

export const metadata: Metadata = {
  title: "Anonymous progress",
  description: "Local anonymous evidence status, export, import, print and reset for released LifeLens outcomes.",
};

export default function ProgressPage() {
  return <ProgressWorkspace />;
}
