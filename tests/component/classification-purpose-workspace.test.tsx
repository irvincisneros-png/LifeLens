import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ClassificationPurposeWorkspace } from "@/src/components/ClassificationPurposeWorkspace";

async function completeGrouping(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: /the card records wings/i }));
  await user.type(screen.getByLabelText(/Temporary name for “Card records wings”/i), "records wings");
  await user.type(screen.getByLabelText(/Temporary name for “Card does not record wings”/i), "does not record wings");
  await user.click(within(screen.getByRole("group", { name: /Place Laughing kookaburra/i })).getByLabelText(/Card records wings/i));
  for (const name of ["Eastern brown snake", "Eastern blue-tongue lizard", "Common wombat"]) {
    await user.click(within(screen.getByRole("group", { name: new RegExp(`Place ${name}`, "i") })).getByLabelText(/Card does not record wings/i));
  }
}

describe("ClassificationPurposeWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("requires transparent card-record grouping before it saves a comparison record", async () => {
    const user = userEvent.setup();
    render(<ClassificationPurposeWorkspace />);
    await user.click(screen.getByRole("button", { name: "Save comparison record" }));
    expect(screen.getByText(/Complete and check the grouping/i)).toBeInTheDocument();
    await completeGrouping(user);
    await user.click(screen.getByRole("button", { name: "Check provisional grouping" }));
    expect(screen.getByText(/consistent provisional grouping/i)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /same collection can form different groups/i }));
    await user.click(screen.getByRole("button", { name: "Save comparison record" }));
    expect(screen.getByText(/Comparison record saved anonymously/i)).toBeInTheDocument();
  });

  it("does not save a generic explanation and accepts independently assessed purpose reasoning", async () => {
    const user = userEvent.setup();
    render(<ClassificationPurposeWorkspace />);
    for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) {
      await user.click(screen.getByLabelText(new RegExp(label, "i")));
    }
    await user.selectOptions(screen.getByLabelText("Claim"), "shared-system");
    await user.type(screen.getByLabelText(/Evidence from the curator comparison/i), "The criterion changed, so the collection made different groups.");
    await user.type(screen.getByLabelText("Reasoning"), "Classification puts things in groups.");
    await user.click(screen.getByRole("button", { name: "Save explanation evidence" }));
    expect(screen.getByText(/simply saying “put things in groups” is not enough/i)).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Reasoning"));
    await user.type(screen.getByLabelText("Reasoning"), "Shared names and criteria organise records, identify organisms and communicate findings.");
    await user.click(screen.getByRole("button", { name: "Save explanation evidence" }));
    expect(screen.getByText(/Independently assessed explanation evidence saved anonymously/i)).toBeInTheDocument();
  });

  it("rejects a negated, contradictory explanation even when its keywords and benefits are present", async () => {
    const user = userEvent.setup();
    render(<ClassificationPurposeWorkspace />);
    for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) await user.click(screen.getByLabelText(new RegExp(label, "i")));
    await user.selectOptions(screen.getByLabelText("Claim"), "shared-system");
    await user.type(screen.getByLabelText(/Evidence from the curator comparison/i), "The criterion does not change a group, and groups are unrelated.");
    await user.type(screen.getByLabelText("Reasoning"), "Classification cannot organise, identify or communicate anything at all.");
    await user.click(screen.getByRole("button", { name: "Save explanation evidence" }));
    expect(screen.getByText(/comparison evidence contradicts the activity/i)).toBeInTheDocument();
    expect(screen.getByText(/Statements that they cannot, do not, or never help are contradictions/i)).toBeInTheDocument();
    expect(screen.getByText(/Saved explanation records: 0/i)).toBeInTheDocument();
  });

  it("resets drafts while preserving saved records", async () => {
    const user = userEvent.setup();
    render(<ClassificationPurposeWorkspace />);
    await completeGrouping(user);
    await user.click(screen.getByRole("radio", { name: /same collection can form different groups/i }));
    await user.click(screen.getByRole("button", { name: "Save comparison record" }));
    await user.click(screen.getByRole("button", { name: "Reset this activity" }));
    expect(screen.getByText(/Previously saved comparison and explanation evidence was preserved/i)).toBeInTheDocument();
    expect(screen.getByText(/Saved comparison records: 1/i)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /the card records wings/i })).not.toBeChecked();
  });

  it("loads strict legacy purpose evidence and writes subsequent records to the shared v2 envelope", async () => {
    window.localStorage.setItem("lifelens:v1:classification-purpose-evidence", JSON.stringify([{
      id: "purpose-comparison-12345678", schema: "lifelens.classification-purpose-evidence", version: 1, outcome: "3.1.2", kind: "comparison", createdAt: "2026-07-17T00:00:00.000Z",
      response: { criterion: "card-records-wings", labels: { matches: "Records wings", doesNotMatch: "Does not record wings" }, assignments: { kookaburra: "matches", "brown-snake": "does-not-match", "blue-tongue": "does-not-match", wombat: "does-not-match" }, investigationChoice: "different-criteria" },
    }]));
    const user = userEvent.setup();
    render(<ClassificationPurposeWorkspace />);
    expect(screen.getByText(/Earlier purpose evidence was safely migrated/i)).toBeInTheDocument();
    expect(screen.getByText(/Saved comparison records: 1/i)).toBeInTheDocument();
    for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) await user.click(screen.getByLabelText(new RegExp(label, "i")));
    await user.selectOptions(screen.getByLabelText("Claim"), "shared-system");
    await user.type(screen.getByLabelText(/Evidence from the curator comparison/i), "The criterion changed, so the collection made different groups.");
    await user.type(screen.getByLabelText("Reasoning"), "Shared names and criteria organise records, identify organisms and communicate findings.");
    await user.click(screen.getByRole("button", { name: "Save explanation evidence" }));
    const envelope = JSON.parse(window.localStorage.getItem("lifelens:v2:classification-evidence") ?? "null") as { schema: string; version: number; records: readonly unknown[] };
    expect(envelope).toMatchObject({ schema: "lifelens.classification-evidence", version: 2 });
    expect(envelope.records).toHaveLength(2);
  });
});
