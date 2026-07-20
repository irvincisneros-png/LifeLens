import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { CELL_STRUCTURES } from "@/src/science/cells/compare-engine";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import { CELL_PROCESS_MODELS, COMMON_CELL_STRUCTURES } from "@/src/games/cells/outcome-games";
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

  it("visibly docks shared structures into both selected models", async () => {
    const user = userEvent.setup();
    const { container } = render(<CellsGame code="3.2.2" />);
    for (let index = 0; index < COMMON_CELL_STRUCTURES.length; index += 1) {
      await user.click(actionButtons(container, "3.2.2")[0]!);
    }
    expect(screen.getAllByText("Cell membrane")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent(/Both models now show/i);
  });

  it("activates organelle stations and visibly routes the two processes", async () => {
    const user = userEvent.setup();
    const organelle = render(<CellsGame code="3.2.3" />);
    expect(actionButtons(organelle.container, "3.2.3")).toHaveLength(ORGANELLES.length);
    for (const button of actionButtons(organelle.container, "3.2.3")) await user.click(button);
    expect(screen.getByText("coordinated")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/All five declared organelle functions/i);
    organelle.unmount();

    const processes = render(<CellsGame code="3.2.6" />);
    for (const button of actionButtons(processes.container, "3.2.6")) await user.click(button);
    expect(screen.getAllByText(/carbon dioxide \+ water/i)).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent(/Both routes are active/i);
    expect(CELL_PROCESS_MODELS).toHaveLength(2);
  });

  it("scans structures, deploys specialist cells and tunes their feature links", async () => {
    const user = userEvent.setup();
    const scanner = render(<CellsGame code="3.2.4" />);
    for (let index = 0; index < CELL_STRUCTURES.length; index += 1) {
      await user.click(actionButtons(scanner.container, "3.2.4")[0]!);
    }
    expect(screen.getByRole("status")).toHaveTextContent(/Comparison scan complete/i);
    scanner.unmount();

    const team = render(<CellsGame code="3.2.8" />);
    for (const button of actionButtons(team.container, "3.2.8")) await user.click(button);
    expect(screen.getByRole("status")).toHaveTextContent(/sharing their specialised jobs/i);
    team.unmount();

    const lab = render(<CellsGame code="3.2.10" />);
    for (const button of actionButtons(lab.container, "3.2.10")) await user.click(button);
    expect(screen.getByRole("status")).toHaveTextContent(/structure–function links are tuned/i);
    expect(SPECIALISED_CELLS).toHaveLength(6);
  });

  it("resets visual state without writing browser storage", async () => {
    const user = userEvent.setup();
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const { container } = render(<CellsGame code="3.2.8" />);
    await user.click(actionButtons(container, "3.2.8")[0]!);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 6");
    await user.click(screen.getByRole("button", { name: "Replay" }));
    expect(screen.getByRole("status")).toHaveTextContent("0 of 6");
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });

  it("rejects an unsupported runtime code without rendering a game", () => {
    const { container } = render(<CellsGame code={"3.1.7" as CellsGameCode} />);
    expect(container).toBeEmptyDOMElement();
  });
});
