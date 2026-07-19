import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KeyFeatureViewer, StructuralBreadthVisual } from "@/src/components/ClassificationStructureVisuals";

describe("classification structural visuals", () => {
  it("gives the animal and plant schematic breadth a complete semantic equivalent", () => {
    const { container } = render(<StructuralBreadthVisual />);
    expect(container.querySelectorAll("svg")).toHaveLength(10);
    expect(screen.getByRole("table", { name: "Semantic equivalent of the structural-breadth diagrams" })).toHaveTextContent("Mammals · vertebrates");
    expect(screen.getByRole("table", { name: "Semantic equivalent of the structural-breadth diagrams" })).toHaveTextContent("Molluscs · invertebrates");
    expect(screen.getByRole("table", { name: "Semantic equivalent of the structural-breadth diagrams" })).toHaveTextContent("Flowering plants");
    expect(screen.getByRole("table", { name: "Semantic equivalent of the structural-breadth diagrams" })).toHaveTextContent("Mosses");
  });

  it("zooms only the schematic and exposes both compared records as table text", () => {
    const onSelect = vi.fn();
    const { container } = render(<KeyFeatureViewer selectedId="kangaroo" onSelect={onSelect} />);
    fireEvent.change(screen.getByLabelText("Comparison specimen"), { target: { value: "blue-tongue" } });
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText("1.5× schematic zoom")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Semantic equivalent of the zoomed comparison" })).toHaveTextContent("Eastern blue-tongue lizard");
    expect(container.querySelector(".key-visual-pair")).toHaveStyle({ "--key-zoom": "1.5" });
    fireEvent.change(screen.getByLabelText("Focus specimen"), { target: { value: "wombat" } });
    expect(onSelect).toHaveBeenCalledWith("wombat");
  });
});
