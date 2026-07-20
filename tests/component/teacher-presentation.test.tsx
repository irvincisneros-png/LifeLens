import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TeacherPresentationWorkspace } from "@/src/components/TeacherPresentationWorkspace";

describe("TeacherPresentationWorkspace", () => {
  it("applies configured presets and only changes presentational layers", async () => {
    const user = userEvent.setup();
    render(<TeacherPresentationWorkspace />);

    expect(
      screen.queryByRole("heading", { name: "Visible labels" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/10× × 4× = 40×/)).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Show labels" }));
    expect(
      screen.getByRole("heading", { name: "Visible labels" }),
    ).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText("Microscope preset"),
      "scale-practice",
    );
    expect(
      screen.getByRole("heading", { name: "Nanoflagellate scale practice" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Suggested answer" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/10× × 40× = 400×/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "/teacher?preset=scale-practice" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /Phase-contrast micrograph of Paraphysomonas/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Approximate 10% manual bar-length reading/),
    ).toBeInTheDocument();
  });

  it("resets to the orientation display and retains a semantic asset fallback", async () => {
    const user = userEvent.setup();
    render(
      <TeacherPresentationWorkspace
        initialPreset="model-limits"
        initialAssetFailed
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Specimen image unavailable",
    );
    await user.click(
      screen.getByRole("button", { name: "Presentation layout" }),
    );
    expect(screen.getByText("Compact")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Reset presentation" }),
    );

    expect(
      screen.getByRole("heading", { name: "Onion epidermis" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Large", { exact: true })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Model limitations" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "No decorative substitute",
    );
    expect(
      screen.getByRole("link", {
        name: /Onion Epidermis Cells W\.M\./,
      }),
    ).toBeInTheDocument();
  });

  it("filters the static route board without exposing a deferred route", async () => {
    const user = userEvent.setup();
    render(<TeacherPresentationWorkspace />);

    await user.selectOptions(screen.getByLabelText("Route topic"), "Cells");
    expect(
      screen.getByRole("link", { name: "Open Cell theory and scale" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Open Taxonomy" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/3\.1\.7 is not listed, linked or substituted/),
    ).toBeInTheDocument();
  });

  it("offers a local assignment preset, printable sheet and declarative coverage without learner records", async () => {
    const user = userEvent.setup();
    render(<TeacherPresentationWorkspace />);

    expect(
      screen.getByRole("heading", {
        name: "One shareable mini-game for every released outcome",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("3.2.11")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /3\.1\.7/i }),
    ).not.toBeInTheDocument();
    await user.selectOptions(
      screen.getByLabelText("Assignment preset"),
      "habitat-report",
    );
    expect(
      screen.getByRole("link", { name: "/teacher?assignment=habitat-report" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open Habitat: Explain report" }),
    ).toHaveAttribute("href", "/habitat/investigate#explain");
    expect(
      screen.getByRole("heading", {
        name: "Lake Illawarra adaptation report sheet",
      }),
    ).toBeInTheDocument();
  });
});
