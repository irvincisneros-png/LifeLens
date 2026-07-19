import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MicroscopeWorkspace } from "@/src/components/MicroscopeWorkspace";

describe("MicroscopeWorkspace", () => {
  it("refuses an objective increase until the specimen is centred", async () => {
    const user = userEvent.setup();
    render(<MicroscopeWorkspace />);
    for (const name of ["Coarse focus lower", "Coarse focus higher", "Fine focus lower", "Fine focus higher"]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    await user.click(screen.getByRole("radio", { name: "10×" }));
    expect(screen.getByText(/Centre the specimen before increasing magnification.*objective was not changed/i)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "4×" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Centre" }));
    await user.click(screen.getByRole("radio", { name: "10×" }));
    expect(screen.getByRole("radio", { name: "10×" })).toBeChecked();
    expect(screen.getByRole("row", { name: /Objective \/ total 10× \/ 100×/i })).toBeInTheDocument();
  });

  it("keeps measurement unavailable for qualitative sources and enables the scale-bar source", async () => {
    const user = userEvent.setup();
    render(<MicroscopeWorkspace />);
    expect(screen.getByRole("button", { name: "Measure specimen size" })).toBeDisabled();
    expect(screen.getByText(/Measurement unavailable:.*qualitative only/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Specimen slide"), "mic-nanoflagellate-scale");
    expect(screen.getByRole("button", { name: "Measure specimen size" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Measure specimen size" }));
    await user.type(screen.getByLabelText("Fraction of field occupied"), "0.5");
    await user.click(screen.getByRole("button", { name: "Calculate estimate" }));
    expect(screen.getByText(/Estimated horizontal size/i)).toBeInTheDocument();
  });

  it("does not unlock support for empty or malformed checks, but does for a complete wrong answer", async () => {
    const user = userEvent.setup();
    render(<MicroscopeWorkspace />);
    const question = screen.getAllByRole("article").find((card) => card.textContent?.includes("total magnification"));
    expect(question).toBeDefined();
    const withinQuestion = question!;
    const controls = within(withinQuestion);
    const check = controls.getByRole("button", { name: "Check answer 1" });
    const hint = controls.getByRole("button", { name: "Show a targeted hint" });
    await user.click(check);
    await user.click(check);
    expect(hint).toBeDisabled();
    const answer = controls.getByLabelText("Answer");
    await user.type(answer, "not a number");
    await user.click(check);
    expect(hint).toBeDisabled();
    await user.clear(answer);
    await user.type(answer, "50");
    await user.click(check);
    expect(hint).toBeEnabled();
  });
});
