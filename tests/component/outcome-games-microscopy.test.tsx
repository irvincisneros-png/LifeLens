import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MicroscopyGame } from "@/src/components/games/microscopy/MicroscopyGame";

describe("MicroscopyGame", () => {
  it("runs the 3.2.5 authentic four-passport microscope mission and replays", async () => {
    const user = userEvent.setup();
    render(<MicroscopyGame code="3.2.5" />);

    await user.click(screen.getByRole("button", { name: "Focus lower" }));
    expect(screen.getByRole("status")).toHaveTextContent(/further from focus/i);
    await user.click(screen.getByRole("button", { name: "Focus higher" }));

    for (const feature of ["Cell boundaries", "Cell outlines", "Branching hyphae", "Rod-shaped cells"]) {
      await user.click(screen.getByRole("button", { name: "Centre specimen" }));
      await user.click(screen.getByRole("button", { name: "Focus higher" }));
      await user.click(screen.getByRole("button", { name: "Focus higher" }));
      await user.click(screen.getByRole("button", { name: "Use 10× objective" }));
      await user.click(screen.getByRole("button", { name: feature }));
      await user.click(screen.getByRole("button", { name: "Record specimen passport" }));
    }

    expect(screen.getByRole("heading", { name: "Build the visible-pattern board" })).toBeInTheDocument();
    for (const [pattern, group] of [
      ["adjoining-boundaries", "plant"],
      ["separate-outlines", "animal"],
      ["branching-threads", "fungal"],
      ["rod-bodies", "bacterial"],
    ] as const) {
      const button = document.querySelector<HTMLButtonElement>(
        `[data-control-id="GAME-ACTION:3.2.5:match-${pattern}-${group}"]`,
      );
      expect(button).not.toBeNull();
      await user.click(button!);
    }
    for (const group of ["plant", "animal"] as const) {
      const button = document.querySelector<HTMLButtonElement>(
        `[data-control-id="GAME-ACTION:3.2.5:bridge-${group}"]`,
      );
      expect(button).not.toBeNull();
      await user.click(button!);
    }

    expect(screen.getByRole("heading", { name: "Microscope comparison complete" })).toBeInTheDocument();
    expect(screen.getByText(/without inventing invisible detail/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Replay mission" }));
    expect(screen.getByRole("heading", { name: "Collect the plant passport" })).toBeInTheDocument();
  });

  it("builds a 3.2.7 sketch from calibrated visible evidence and rejects invented labels", async () => {
    const user = userEvent.setup();
    render(<MicroscopyGame code="3.2.7" />);

    await user.click(screen.getByRole("button", { name: "Nucleus" }));
    expect(screen.getByRole("status")).toHaveTextContent(/not supported by this reviewed source/i);
    for (const point of [1, 2, 3, 4, 5, 6]) {
      await user.click(screen.getByRole("button", { name: `Place outline node ${point}` }));
    }
    expect(screen.getByRole("img", { name: /Current drawing with 6 connected outline nodes/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Select single-line drawing tool" }));
    await user.click(screen.getByRole("button", { name: "Cell outline" }));
    await user.click(screen.getByRole("button", { name: "5 µm scale bar" }));
    await user.click(screen.getByRole("button", { name: "Check scientific sketch" }));

    expect(screen.getByRole("heading", { name: "Observation-based sketch complete" })).toBeInTheDocument();
    expect(screen.getByText(/without invented organelles/i)).toBeInTheDocument();
  });

  it("keeps 3.2.11 as rehearsal and never claims a practical observation", async () => {
    const user = userEvent.setup();
    render(<MicroscopyGame code="3.2.11" />);

    expect(screen.getByText(/Rehearsal only · teacher-supervised practical required/i)).toBeInTheDocument();
    const safetyButtons = screen.getAllByRole("button").filter((button) => button.dataset.controlId?.startsWith("GAME-ACTION:3.2.11:safety-"));
    for (const button of safetyButtons) await user.click(button);
    for (const controlId of [
      "GAME-ACTION:3.2.11:target-animal-epithelial-1",
      "GAME-ACTION:3.2.11:target-animal-epithelial-2",
      "GAME-ACTION:3.2.11:target-plant-conducting-tissue-1",
      "GAME-ACTION:3.2.11:target-plant-conducting-tissue-2",
    ]) {
      const button = document.querySelector<HTMLButtonElement>(`[data-control-id="${controlId}"]`);
      expect(button).not.toBeNull();
      await user.click(button!);
    }
    await user.click(screen.getByRole("button", { name: /Compare under teacher-directed conditions/i }));
    await user.click(screen.getByRole("button", { name: /Keep “not visible” separate from “absent”/i }));

    expect(screen.getByRole("heading", { name: "Practical workflow rehearsed" })).toBeInTheDocument();
    expect(screen.getByText(/No observation or practical completion has been claimed/i)).toBeInTheDocument();
  });

  it("activates the fixed-source 3.3.1 web while enforcing source scope", async () => {
    const user = userEvent.setup();
    render(<MicroscopyGame code="3.3.1" />);

    expect(screen.getByText(/Fixed-source activity · teacher review required/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Seven-rank classification/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/does not support Seven-rank classification/i);

    const connect = async (sourceName: RegExp, nodeName: RegExp) => {
      await user.click(screen.getByRole("button", { name: sourceName }));
      await user.click(screen.getByRole("button", { name: nodeName }));
    };
    await connect(/Australian Faunal Directory: Macropus giganteus/i, /Seven-rank classification/i);
    await connect(/Biology 2e, 4.1 Studying Cells/i, /Cellular organisation/i);
    await connect(/Eastern Grey Kangaroo.*organism-specific/i, /Energy use/i);
    await connect(/Eastern Grey Kangaroo.*organism-specific/i, /^Response/i);
    await connect(/Eastern Grey Kangaroo.*organism-specific/i, /Growth and development/i);
    await connect(/Eastern Grey Kangaroo.*organism-specific/i, /Reproduction and life cycle/i);
    await connect(/Biology 2e, 41.4 Nitrogenous Wastes/i, /Waste removal/i);
    await connect(/Biology 2e, 33.3 Homeostasis/i, /^RegulationNeeds/i);
    await user.click(screen.getByRole("button", { name: "Add the source-scope boundary" }));

    expect(screen.getByRole("heading", { name: "Kangaroo evidence web activated" })).toBeInTheDocument();
    expect(screen.getByText(/external teacher review remains required/i)).toBeInTheDocument();
  });
});
