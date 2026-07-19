import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MasteryWorkspace } from "@/src/components/MasteryWorkspace";

describe("MasteryWorkspace", () => {
  it("starts a local-only challenge, grades a deterministic response and gates support", async () => {
    const user = userEvent.setup();
    render(<MasteryWorkspace />);
    await user.click(
      screen.getByRole("button", { name: "Start mastery challenge" }),
    );
    expect(screen.getByRole("button", { name: "Show hint" })).toBeDisabled();
    await user.click(
      screen.getByRole("radio", { name: /It may be alive while dormant/i }),
    );
    await user.click(screen.getByRole("button", { name: "Check response" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      /not authenticated mastery, a grade/i,
    );
    expect(
      screen.getByText(/Correct\. living evidence is supported/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/1 of 53 templates checked/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show hint" })).toBeEnabled();
  });

  it("uses a keyboard-operable ordered sequence and keeps 3.1.7 out of the challenge", async () => {
    const user = userEvent.setup();
    render(<MasteryWorkspace />);
    await user.click(
      screen.getByRole("button", { name: "Start mastery challenge" }),
    );
    for (let index = 0; index < 6; index += 1)
      await user.click(screen.getByRole("button", { name: "Next question" }));
    expect(
      screen.getByText(/Put these ranks from broadest/i),
    ).toBeInTheDocument();
    const select = screen.getByLabelText("Next item");
    await user.selectOptions(select, "kingdom");
    await user.click(screen.getByRole("button", { name: "Add to sequence" }));
    expect(screen.getByText("kingdom", { selector: "li" })).toBeInTheDocument();
    expect(
      screen.getByText(/3\.1\.7 is explicitly deferred/i),
    ).toBeInTheDocument();
  });

  it("renders native diagram, table and variable evidence with non-visual equivalents", async () => {
    const user = userEvent.setup();
    render(<MasteryWorkspace />);
    await user.click(
      screen.getByRole("button", { name: "Start mastery challenge" }),
    );
    await user.click(screen.getByRole("button", { name: "Next question" }));
    expect(
      screen.getByText("Detached-leaf evidence diagram"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/The released diagram records a dry leaf/i),
    ).toBeInTheDocument();
    for (let index = 0; index < 7; index += 1)
      await user.click(screen.getByRole("button", { name: "Next question" }));
    expect(screen.getByRole("table")).toHaveAccessibleName(
      "Two-path taxonomy table",
    );
    for (let index = 0; index < 4; index += 1)
      await user.click(screen.getByRole("button", { name: "Next question" }));
    expect(
      screen.getByText("Adaptation-report variable organiser"),
    ).toBeInTheDocument();
    expect(screen.getByText("Environmental condition")).toBeInTheDocument();
  });
});
