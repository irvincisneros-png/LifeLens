import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExploreWorkspace } from "@/src/components/ExploreWorkspace";

describe("ExploreWorkspace", () => {
  it("filters released routes and source-scoped terms without exposing deferred content", async () => {
    const user = userEvent.setup();
    render(<ExploreWorkspace />);
    expect(screen.getByRole("heading", { name: "Explore released science ideas" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Topic"), "Cells");
    expect(screen.getByRole("link", { name: "Open Cell theory" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Open Taxonomy" })).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Search glossary"), "mitochond");
    expect(screen.getByRole("heading", { name: "Mitochondria" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Pneumatophores (aerial roots)" })).not.toBeInTheDocument();
    expect(screen.getByText(/3\.1\.7 is not included/i)).toBeInTheDocument();
  });
});
