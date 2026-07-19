import type { Metadata } from "next";
import { ScientificDrawingWorkspace } from "@/src/components/ScientificDrawingWorkspace";

export const metadata: Metadata = {
  title: "Scientific drawing",
  description: "Create a validated scientific drawing or structured non-visual equivalent from reviewed microscope evidence.",
};

type DrawingPageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

export default async function DrawingPage({ searchParams }: DrawingPageProps) {
  const query = await searchParams;
  const slideId = typeof query.slide === "string" ? query.slide : "mic-paramecium";
  return <ScientificDrawingWorkspace
    initialSlideId={slideId}
    initialCanvasUnavailable={query.fixture === "canvas-off" || query.canvas === "off"}
    initialOverlayAssetFailed={query.fixture === "asset-error" || query.asset === "error"}
    initialReferenceAssetFailed={query.reference === "error"}
  />;
}
