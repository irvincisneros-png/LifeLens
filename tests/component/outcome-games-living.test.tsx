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
  it("powers all seven MRS GREN stations without writing browser evidence", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    window.sessionStorage.clear();
    render(<LivingWorldGame code="3.1.1" />);

    await press(user, "Drag both specimens");
    expect(screen.getByText(/not evidence that an organism moved/i)).toBeInTheDocument();
    expect(document.querySelector('[data-model="movement"]')).toHaveAttribute("data-powered", "false");

    const path = [
      ["Advance the observation timer", /Charge R · Respiration/],
      ["Open both molecule gates", /Charge S · Sensitivity/],
      ["Tap the stimulus pad", /Charge G · Growth/],
      ["Advance water + time", /Charge R · Reproduction/],
      ["Advance one life-cycle step", /Charge E · Excretion/],
      ["Open route A: blood → kidneys", /Charge N · Nutrition/],
      ["Open each organism’s matched gate", "Complete MRS GREN"],
    ] as const;
    for (const [control, next] of path) {
      await press(user, control);
      expect(document.querySelector(".mrs-station")).toHaveAttribute("data-powered", "true");
      await press(user, next);
    }

    expect(screen.getByRole("heading", { name: /MRS GREN fully powered/i })).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
    expect(document.querySelector("textarea")).not.toBeInTheDocument();
  });

  it("persists the sound preference without changing game progress", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    const view = render(<LivingWorldGame code="3.1.1" />);

    const mute = screen.getByRole("button", { name: "Mute game sound" });
    expect(mute).toHaveAttribute("aria-pressed", "false");
    await press(user, "Mute game sound");
    expect(screen.getByRole("button", { name: "Turn game sound on" })).toHaveAttribute("aria-pressed", "true");
    await press(user, "Advance the observation timer");
    expect(document.querySelector(".mrs-station")).toHaveAttribute("data-powered", "true");

    view.unmount();
    render(<LivingWorldGame code="3.1.1" />);
    expect(screen.getByRole("button", { name: "Turn game sound on" })).toHaveAttribute("aria-pressed", "true");
    await press(user, "Turn game sound on");
    expect(screen.getByRole("button", { name: "Mute game sound" })).toHaveAttribute("aria-pressed", "false");
    window.localStorage.clear();
  });

  it("orders twelve visual specimens, identifies, compares and communicates a shared record", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.2" />);

    await press(user, /Laughing kookaburra/);
    await press(user, "Place selected specimen in Fungi");
    expect(screen.getByText(/conflicts with the record/i)).toBeInTheDocument();

    const groups = [
      ["Animals", [/Laughing kookaburra/, /Common wombat/, /Eastern blue-tongue lizard/]],
      ["Plants", [/Sunflower/, /Bird’s-nest fern/, /Sphagnum moss/]],
      ["Fungi", [/Oyster mushroom/, /Bracket fungus/, /Bread mould/]],
      ["Protists", [/Paramecium/, /Euglena/, /Freshwater diatoms/]],
    ] as const;
    for (const [group, specimens] of groups) {
      for (const specimen of specimens) {
        await press(user, specimen);
        await press(user, `Place selected specimen in ${group}`);
      }
    }

    await press(user, "Open identification scanner");
    await press(user, /Paramecium/);
    await press(user, /Sunflower makes sugars using light/);
    await press(user, "Eastern blue-tongue lizard");
    await press(user, "Animals section");
    await press(user, /scales · four limbs · ingests food/);
    await press(user, "Transmit shared record");

    expect(screen.getByRole("heading", { name: /Chaos became a shared system/i })).toBeInTheDocument();
    expect(document.querySelectorAll(".archive-completion-wall .archive-portrait")).toHaveLength(12);
  });

  it("keeps Living World progress in place after an unsupported action", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.5" />);

    await press(user, "Dry alpine snow");

    expect(screen.getByText(/That condition is not supported/i)).toBeInTheDocument();
    expect(screen.getByText("0 of 3 source cards resolved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Soft, waterlogged sediment with little oxygen" })).toBeInTheDocument();
  });

  it("builds the nested taxonomy path and forges a correctly cased binomial", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.3" />);

    for (const rank of ["kingdom", "phylum", "class", "order", "family", "genus", "species"]) {
      await press(user, rank);
    }
    await press(user, "Trace the kangaroo path");
    await press(user, "Animalia");
    await press(user, "Chordata");
    await press(user, "Reptilia");
    expect(screen.getByText(/closes the target route/i)).toBeInTheDocument();
    await press(user, "Mammalia");
    await press(user, "Diprotodontia");
    await press(user, "Macropodidae");
    await press(user, "Macropus");
    await press(user, "Macropus giganteus");
    await press(user, "Open binomial forge");
    await press(user, "macropus");
    expect(screen.getByText(/genus starts with an uppercase/i)).toBeInTheDocument();
    await press(user, "Macropus");
    await press(user, "Giganteus");
    expect(screen.getByText(/specific epithet stays lowercase/i)).toBeInTheDocument();
    await press(user, "giganteus");
    await press(user, /Stamp Macropus giganteus/);

    expect(screen.getByRole("heading", { name: /Seven nested ranks/i })).toBeInTheDocument();
    expect(screen.getAllByText("Macropus giganteus").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: "Rebuild the taxonomy lens" })).toHaveAttribute("data-control-id", "GAME-REPLAY:3.1.3");
  });

  it("compares structural features within and between teaching groups", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.4" />);

    await press(user, "External hair or fur");
    await press(user, "Body scales");
    await press(user, /body-covering evidence differs/i);

    expect(screen.getByRole("heading", { name: /compared a shared feature within/i })).toBeInTheDocument();
  });

  it("builds supported adaptation routes while preserving a habitat-only boundary", async () => {
    const user = userEvent.setup();
    render(<LivingWorldGame code="3.1.5" />);

    await press(user, "Soft, waterlogged sediment with little oxygen");
    await press(user, /May help roots access gases/i);
    await press(user, "Fast hopping");
    await press(user, /act like sprung ropes/i);
    await press(user, /No causal feature–condition route is established/i);

    expect(screen.getByRole("heading", { name: /built two supported adaptation routes/i })).toBeInTheDocument();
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
