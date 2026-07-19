import type { Metadata } from "next";
import { CellTheoryScaleWorkspace } from "@/src/components/CellTheoryScaleWorkspace";
export const metadata: Metadata = { title: "Cell theory and scale", description: "Order an organism-to-cell scale model and explain the three statements of cell theory." };
export default function CellTheoryScalePage() { return <CellTheoryScaleWorkspace />; }
