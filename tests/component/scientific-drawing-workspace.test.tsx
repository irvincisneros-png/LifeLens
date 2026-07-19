import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ScientificDrawingWorkspace } from "@/src/components/ScientificDrawingWorkspace";

describe("ScientificDrawingWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("completes the structured non-visual path and reveals comparison only after valid submission", async () => {
    const user = userEvent.setup();
    render(<ScientificDrawingWorkspace initialCanvasUnavailable />);
    expect(screen.getByRole("img", { name: /Authentic reviewed microscope source for Paramecium/i })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: "Show reviewed comparison overlay" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Scientific drawing title" }), { target: { value: "Paramecium scientific drawing" } });
    await user.click(screen.getByRole("button", { name: "Add structured feature" }));
    await user.click(screen.getByRole("button", { name: "Add observable label" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Observation annotation" }), { target: { value: "Several whole-cell forms are visible in the reviewed source." } });
    fireEvent.change(screen.getByRole("textbox", { name: "Uncertainty or source limitation" }), { target: { value: "The source has no calibrated scale and limited resolution." } });
    await user.click(screen.getByRole("button", { name: "Submit scientific drawing" }));
    expect(screen.getByText(/Valid anonymous drawing evidence retained/)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Show reviewed comparison overlay" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1 submitted drawing record" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit scientific drawing" }));
    expect(screen.getByText(/unchanged scientific drawing is already submitted/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1 submitted drawing record" })).toBeInTheDocument();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "Reset drawing activity" }));
    expect(screen.queryByRole("checkbox", { name: "Show reviewed comparison overlay" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1 submitted drawing record" })).toBeInTheDocument();
  });

  it("blocks incomplete evidence and view reset preserves a completed draft", async () => {
    const user = userEvent.setup();
    render(<ScientificDrawingWorkspace initialCanvasUnavailable />);
    await user.click(screen.getByRole("button", { name: "Submit scientific drawing" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/specific scientific drawing title/i);
    const title = screen.getByRole("textbox", { name: "Scientific drawing title" });
    fireEvent.change(title, { target: { value: "Preserved drawing draft" } });
    await user.click(screen.getByRole("button", { name: "Reset drawing view" }));
    expect(title).toHaveValue("Preserved drawing draft");
    expect(screen.getByText(/Draft work and submitted evidence were preserved/)).toBeInTheDocument();
  });
});
