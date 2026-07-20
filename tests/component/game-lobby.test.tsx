import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GameLobby } from "@/src/components/games/GameLobby";

describe("mini-game lobby", () => {
  it("keeps all 18 outcomes visible in the three student-facing groups", () => {
    const { container } = render(<GameLobby />);

    expect(container.querySelectorAll("[data-game-code]")).toHaveLength(18);
    expect(within(screen.getByRole("region", { name: "Classification" })).getAllByRole("article")).toHaveLength(6);
    expect(within(screen.getByRole("region", { name: "Cells" })).getAllByRole("article")).toHaveLength(11);
    expect(within(screen.getByRole("region", { name: "In Context" })).getAllByRole("article")).toHaveLength(1);
    expect(container.querySelector('[data-game-code="3.1.7"]')).toBeNull();
    expect(screen.queryByText(/cultural review|deliberately absent|authorised community/i)).not.toBeInTheDocument();
  });

  it("offers only outcome 3.1.1 as a launch control", () => {
    const { container } = render(<GameLobby />);
    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/play/3-1-1");
    expect(links[0]).toHaveAttribute("data-control-id", "GAME-LAUNCH:3.1.1");
    expect(container.querySelectorAll('[data-game-status="ready"]')).toHaveLength(1);
  });

  it("renders every unavailable outcome as an inert, explicit TBA status", () => {
    const { container } = render(<GameLobby />);
    const tbaCards = [...container.querySelectorAll<HTMLElement>('[data-game-status="tba"]')];

    expect(tbaCards).toHaveLength(17);
    for (const card of tbaCards) {
      expect(within(card).getByRole("status")).toHaveTextContent("TBAIn developmentNot available yet");
      expect(card.querySelector("a, button, input, select, textarea, [tabindex]")).toBeNull();
    }
  });
});
