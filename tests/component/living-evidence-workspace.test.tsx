import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LivingEvidenceWorkspace } from "@/src/components/LivingEvidenceWorkspace";
import { LIVING_CASES } from "@/src/science/living/evidence-engine";

function completeSort() {
  for (const item of LIVING_CASES) {
    fireEvent.change(screen.getByLabelText(`Classification for ${item.shortLabel}`), { target: { value: item.classification } });
  }
}

async function passMisconceptionCheck(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByLabelText(/one clue that must be considered with a body of evidence/i));
  await user.click(screen.getByLabelText(/use life-cycle or population evidence/i));
  await user.click(screen.getByLabelText(/Unknown — not established/i));
  await user.click(screen.getByRole("button", { name: "Check these ideas" }));
}

async function fillValidCoralCer(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText("Case for CER"), "live-coral-colony");
  fireEvent.change(screen.getByLabelText("Claim"), { target: { value: "This qualified live coral colony is living." } });
  fireEvent.click(document.querySelector('[data-control-id="LIVE-CER-EVIDENCE:coral-polyps"]') as HTMLElement);
  fireEvent.click(document.querySelector('[data-control-id="LIVE-CER-EVIDENCE:coral-waste"]') as HTMLElement);
  fireEvent.change(screen.getByLabelText("Reasoning"), { target: { value: "The colony has organised animal cells in its polyps, and coordinated waste removal demonstrates a second life process; together those observations support the living claim." } });
  fireEvent.change(screen.getByLabelText("Limitation"), { target: { value: "One characteristic alone is not enough to decide whether something is living." } });
}

describe("LivingEvidenceWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  });

  it("renders the complete seven-step rhythm, 12 qualified cases and claim-level sources", async () => {
    const user = userEvent.setup();
    const { container } = render(<LivingEvidenceWorkspace />);
    expect(within(screen.getByRole("navigation", { name: "Living-things learning rhythm" })).getAllByRole("link")).toHaveLength(7);
    expect(within(screen.getByLabelText("Living-things cases")).getAllByRole("button")).toHaveLength(12);
    expect(container.querySelectorAll(".life-characteristics [role=listitem]")).toHaveLength(7);
    expect(screen.getByText(/viruses are the only extension case/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Virus \(extension\)/i }));
    expect(screen.getByText(/using host machinery/i)).toBeInTheDocument();
    expect(container.querySelectorAll(".claim-evidence-list a").length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".living-source-register li").length).toBeGreaterThanOrEqual(20);
  });

  it("checks, saves and deduplicates the exact complete sort while preserving it across reload", async () => {
    const user = userEvent.setup();
    const first = render(<LivingEvidenceWorkspace />);
    completeSort();
    await user.click(screen.getByRole("button", { name: "Check complete case sort" }));
    expect(screen.getByText("All 12 cases are supported")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save current complete sort" }));
    expect(screen.getByText(/Saved anonymous complete case-sort evidence/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save current complete sort" }));
    expect(screen.getByText(/already saved; no duplicate was added/i)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("lifelens:v1:living-evidence") ?? "null").records).toHaveLength(1);
    first.unmount();
    render(<LivingEvidenceWorkspace />);
    expect(await screen.findByText(/1 current complete sort and 0 distinct valid CER records are saved/i)).toBeInTheDocument();
  });

  it("gates help by attempts, retains support provenance and locks worked reasoning until a full reset", async () => {
    const user = userEvent.setup();
    const { container } = render(<LivingEvidenceWorkspace />);
    const prompt = screen.getByRole("button", { name: "Show prompt" });
    const hint = screen.getByRole("button", { name: "Show hint" });
    const worked = screen.getByRole("button", { name: /Show practice-only worked example/i });
    expect(prompt).toBeDisabled(); expect(hint).toBeDisabled(); expect(worked).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Check these ideas" }));
    expect(screen.getByText(/incomplete response does not count as an attempt/i)).toBeInTheDocument();
    expect(prompt).toBeDisabled(); expect(hint).toBeDisabled(); expect(worked).toBeDisabled();
    await user.click(screen.getByLabelText(/It proves the robot is living/i));
    await user.click(screen.getByLabelText(/Yes, or it is not living/i));
    await user.click(screen.getByLabelText(/^Absent$/i));
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      await user.click(screen.getByRole("button", { name: "Check these ideas" }));
      if (attempt === 1) expect(prompt).toBeEnabled();
      if (attempt === 2) expect(hint).toBeEnabled();
      if (attempt === 3) expect(worked).toBeEnabled();
    }
    await user.click(hint);
    expect(screen.getByText(/Help recorded for this attempt:/i)).toHaveTextContent("hint");
    await user.selectOptions(screen.getByLabelText("Case for CER"), "live-coral-colony");
    await user.click(screen.getByRole("button", { name: "Reset CER attempt" }));
    expect(screen.getByText(/Help recorded for this attempt:/i)).toHaveTextContent("hint");
    await user.click(worked);
    expect(screen.getByText(/Practice-only worked reasoning/i)).toBeInTheDocument();
    await passMisconceptionCheck(user);
    await fillValidCoralCer(user);
    await user.click(screen.getByRole("button", { name: "Check CER" }));
    expect(container.querySelector('[data-control-id="LIVE-CER-SAVE"]')).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Reset the full activity for a fresh independent attempt/i }));
    expect(screen.queryByText(/Practice-only worked reasoning/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Help recorded for this attempt:/i)).toHaveTextContent("none");
  });

  it("rejects a missing limitation and saves a fresh independently reasoned non-virus CER", async () => {
    const user = userEvent.setup();
    render(<LivingEvidenceWorkspace />);
    await passMisconceptionCheck(user);
    await fillValidCoralCer(user);
    await user.clear(screen.getByLabelText("Limitation"));
    await user.type(screen.getByLabelText("Limitation"), "No limits.");
    await user.click(screen.getByRole("button", { name: "Check CER" }));
    expect(screen.getByText(/limitation in at least eight words/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save valid non-virus CER" })).toBeDisabled();
    await user.clear(screen.getByLabelText("Limitation"));
    await user.type(screen.getByLabelText("Limitation"), "One characteristic alone is not enough to decide whether something is living.");
    await user.click(screen.getByRole("button", { name: "Check CER" }));
    expect(screen.getByText("CER is supported")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save valid non-virus CER" }));
    expect(screen.getByText(/Saved anonymous non-virus CER evidence/i)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("lifelens:v1:living-evidence") ?? "null").records).toHaveLength(1);
  });
});
