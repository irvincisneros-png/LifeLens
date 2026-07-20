import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { CELL_STRUCTURES } from "@/src/science/cells/compare-engine";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import {
  CELL_COMPARISON_SORT_TOKENS,
  CELL_PROCESS_DECISIONS,
  SPECIALIST_FEATURE_OPTIONS,
  SPECIALIST_JOB_OPTIONS,
  featureLabel,
} from "@/src/games/cells/outcome-games";
import { CELLS_GAME_CODES, CellsGame, type CellsGameCode } from "@/src/components/games/cells";

function actionButtons(container: HTMLElement, code: CellsGameCode): HTMLButtonElement[] {
  return [...container.querySelectorAll<HTMLButtonElement>(`button[data-control-id^="GAME-ACTION:${code}:"]`)];
}

describe("cells outcome mini-games", () => {
  it.each(CELLS_GAME_CODES)("renders %s as keyboard-native, transient play", (code) => {
    const { container } = render(<CellsGame code={code} />);
    expect(container.querySelector("textarea, input")).toBeNull();
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: "Replay" })).toHaveAttribute("data-control-id", `GAME-REPLAY:${code}`);
    for (const button of actionButtons(container, code)) {
      expect(button.getAttribute("data-control-id")).toMatch(new RegExp(`^GAME-ACTION:${code.replaceAll(".", "\\.")}:`));
    }
  });

  it("makes all three cell-theory ideas visible through containment then tissue repair", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.1" />);

    await user.click(screen.getByRole("button", { name: "Move Organism earlier" }));
    await user.click(screen.getByRole("button", { name: "Move Organism earlier" }));
    await user.click(screen.getByRole("button", { name: "Move Tissue earlier" }));
    await user.click(screen.getByRole("button", { name: "Move Tissue earlier" }));
    await user.click(screen.getByRole("button", { name: "Map the scale journey" }));

    expect(screen.getByText("Living things are cellular.")).toHaveAttribute("data-complete", "true");
    expect(screen.getByText("New cells arise from existing cells.")).toHaveAttribute("data-complete", "false");
    await user.click(screen.getByRole("button", { name: /Divide an existing cell/i }));
    expect(screen.getByText("new cell")).toBeInTheDocument();
    expect(screen.getByText("New cells arise from existing cells.")).toHaveAttribute("data-complete", "true");
    expect(screen.getByRole("status")).toHaveTextContent(/Cell theory voyage complete/i);
  });

  it("rejects a wrong cell-model destination and only docks correctly placed structures", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.2" />);
    await user.click(screen.getByRole("button", { name: "Place in plant model only" }));
    expect(screen.getByRole("status")).toHaveTextContent(/does not go only in the plant model/i);
    expect(screen.getByRole("button", { name: "Place in both selected models" })).toBeEnabled();
    for (const structure of CELL_STRUCTURES) {
      await user.click(screen.getByRole("button", { name: structure.occurrence === "both" ? "Place in both selected models" : "Place in plant model only" }));
    }
    expect(screen.getByText("Cell wall")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Comparison complete/i);
  });

  it("requires organelle event decisions rather than station activation", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.3" />);
    await user.click(screen.getByRole("button", { name: "Cytoplasm" }));
    expect(screen.getByRole("status")).toHaveTextContent(/not the best response/i);
    expect(screen.getByText("standby")).toBeInTheDocument();
    for (const organelle of ORGANELLES) await user.click(screen.getByRole("button", { name: organelle.label }));
    expect(screen.getByText("coordinated")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/All five declared organelle functions/i);
  });

  it("requires correct matter routes and a separate energy decision", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.6" />);
    await user.click(screen.getByRole("button", { name: "glucose + oxygen" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Matter route unchanged/i);
    expect(screen.getAllByText("Route not yet built")).toHaveLength(2);
    for (const process of CELL_PROCESS_DECISIONS) {
      await user.click(screen.getByRole("button", { name: process.inputs }));
      await user.click(screen.getByRole("button", { name: process.outputs }));
      await user.click(screen.getByRole("button", { name: process.energy }));
    }
    expect(screen.getByRole("status")).toHaveTextContent(/Both routes are active/i);
  });

  it("sorts the bounded comparison before applying a changed chloroplast scenario", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.4" />);
    await user.click(screen.getByRole("button", { name: "Sort: plant model" }));
    expect(screen.getByRole("status")).toHaveTextContent(/token has not moved/i);
    for (const token of CELL_COMPARISON_SORT_TOKENS) {
      await user.click(screen.getByRole("button", { name: `Sort: ${token.zone === "plant-model" ? "plant model" : token.zone}` }));
    }
    await user.click(screen.getByRole("button", { name: "Place chloroplast in root-cell model" }));
    expect(screen.getByRole("status")).toHaveTextContent(/board is unchanged/i);
    await user.click(screen.getByRole("button", { name: "Place chloroplast in green leaf-cell model" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Comparison scan complete/i);
  });

  it("deploys specialists only when their feature evidence matches the job", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.8" />);
    await user.click(screen.getByRole("button", { name: SPECIALIST_JOB_OPTIONS[1]!.label }));
    expect(screen.getByRole("status")).toHaveTextContent(/does not fit the evidence/i);
    for (const cell of SPECIALISED_CELLS) await user.click(screen.getByRole("button", { name: cell.function }));
    expect(screen.getByRole("status")).toHaveTextContent(/sharing their specialised jobs/i);
  });

  it("keeps function offline until the correct structural feature is selected", async () => {
    const user = userEvent.setup();
    render(<CellsGame code="3.2.10" />);
    const firstSet = SPECIALIST_FEATURE_OPTIONS[0]!;
    await user.click(screen.getByRole("button", { name: featureLabel(firstSet.options[1]) }));
    expect(screen.getByRole("status")).toHaveTextContent(/Function remains offline/i);
    for (const cell of SPECIALISED_CELLS) {
      await user.click(screen.getByRole("button", { name: cell.feature }));
    }
    expect(screen.getByRole("status")).toHaveTextContent(/structure–function links are tuned/i);
  });

  it("resets visual state without writing browser storage", async () => {
    const user = userEvent.setup();
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    render(<CellsGame code="3.2.8" />);
    await user.click(screen.getByRole("button", { name: SPECIALISED_CELLS[0]!.function }));
    expect(screen.getByRole("status")).toHaveTextContent(/deployed/i);
    await user.click(screen.getByRole("button", { name: "Replay" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Team reset/i);
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });

  it("rejects an unsupported runtime code without rendering a game", () => {
    const { container } = render(<CellsGame code={"3.1.7" as CellsGameCode} />);
    expect(container).toBeEmptyDOMElement();
  });
});
