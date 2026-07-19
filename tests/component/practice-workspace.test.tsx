import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { PracticeWorkspace } from "@/src/components/PracticeWorkspace";

describe("PracticeWorkspace", () => {
  beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear(); });

  it("gates help, records a false answer locally and never presents it as Progress evidence", async () => {
    const user = userEvent.setup(); render(<PracticeWorkspace />);
    expect(screen.getByRole("button", { name: "Show hint" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: /anything that moves/i }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByText(/Not yet\. Movement can be caused/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show hint" })).toBeEnabled();
    expect(screen.getByText(/not Progress evidence/i)).toBeInTheDocument();
  });

  it("keeps local attempts when the current view is reset and excludes evidence-only/review-only outcomes", async () => {
    const user = userEvent.setup(); render(<PracticeWorkspace />);
    await user.click(screen.getByRole("radio", { name: /a dormant seed/i }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    await user.click(screen.getByRole("button", { name: "Reset current view" }));
    expect(screen.getByText(/Saved local practice attempts are unchanged/i)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /^Guided/i }));
    const options = Array.from((screen.getByLabelText("Released outcome") as HTMLSelectElement).options).map((option) => option.value);
    expect(options).not.toEqual(expect.arrayContaining(["3.1.7", "3.2.7", "3.2.11", "3.3.1"]));
  });
});
