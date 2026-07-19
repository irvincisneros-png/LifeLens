import type { Metadata } from "next";
import { ExploreWorkspace } from "@/src/components/ExploreWorkspace";

export const metadata: Metadata = {
  title: "Explore and glossary",
  description: "A bounded index of released LifeLens activities and source-scoped Year 7 science glossary.",
};

export default function ExplorePage() {
  return <ExploreWorkspace />;
}
