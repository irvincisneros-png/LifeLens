import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LivingWorldGame } from "@/src/components/games/living/LivingWorldGame";

async function press(user: ReturnType<typeof userEvent.setup>, name: string | RegExp) {
  const button = screen.getByRole("button", { name });
  button.focus();
  expect(button).toHaveFocus();
  await user.keyboard("{Enter}");
}

describe("LivingWorldGame keyboard play paths", () => {
  it("completes Life Signals Lab without writing browser evidence", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    window.sessionStorage.clear();
    render(<LivingWorldGame code="3.1.1" />);

    await press(user, "Living");
    await press(user, "Never-living");
    await press(user, "Once-living");
    await press(user, "Boundary case");

    expect(screen.getByRole("heading", { name: /used patterns of evidence/i })).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
    expect(document.querySelector("textarea")).not.toBeInTheDocument();
  });

  it("re-sorts Curator Chaos through both declared criteria", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.2" />);

    await press(user, "Card records wings");
    await press(user, "Card does not record wings");
    await press(user, "Card does not record wings");
    await press(user, "Card does not record wings");
    await press(user, "Card does not record hair/fur");
    await press(user, "Card does not record hair/fur");
    await press(user, "Card does not record hair/fur");
    await press(user, "Card records hair/fur");

    expect(screen.getByRole("heading", { name: /reorganised one collection/i })).toBeInTheDocument();
  });

  it("builds the Taxonomy Tower and unlocks a full binomial", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.3" />);

    for (const rank of ["kingdom", "phylum", "class", "order", "family", "genus", "species"]) {
      await press(user, rank);
    }
    await press(user, "Macropus giganteus");

    expect(screen.getByRole("heading", { name: /tower complete/i })).toHaveTextContent("Macropus giganteus");
  });

  it("completes Feature Detective while keeping unknown distinct from absence", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.4" />);

    await press(user, "Observed");
    await press(user, "Inferred from the supplied description");
    await press(user, "Unknown / not visible");
    await press(user, "Uncertain");

    expect(screen.getByRole("heading", { name: /kept observation, inference and uncertainty separate/i })).toBeInTheDocument();
  });

  it("completes Estuary Adaptation Rescue without treating context as field presence", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.5" />);

    await press(user, /Aerial roots are associated with saline/i);
    await press(user, /support local plant-community context/i);
    await press(user, /supports habitat context/i);

    expect(screen.getByRole("heading", { name: /restored the evidence boundary/i })).toBeInTheDocument();
  });

  it("follows a complete dichotomous-key path and can repair a wrong turn", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.6" />);

    await press(user, "The supplied record describes hair/fur");
    expect(screen.getByRole("button", { name: "Backtrack and repair" })).toBeInTheDocument();
    await press(user, "Backtrack and repair");
    await press(user, "The supplied record describes body scales");
    await press(user, "The supplied record describes no limbs");
    await press(user, "The supplied record describes hair/fur");
    await press(user, "The supplied record describes hind legs larger than forelimbs");

    expect(screen.getByRole("heading", { name: /identified both specimens/i })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-control-id^="GAME-ACTION:3.1.6:"]').length).toBe(0);
    expect(screen.getByRole("button", { name: "Play again" })).toHaveAttribute("data-control-id", "GAME-REPLAY:3.1.6");
  });
});
