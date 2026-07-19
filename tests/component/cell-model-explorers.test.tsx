import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CellModelExplorer } from "@/src/components/CellModelExplorer";
import { ProcessFlowExplorer } from "@/src/components/ProcessFlowExplorer";
import { OrganisationExplorer } from "@/src/components/OrganisationExplorer";

describe("cell model explorers", () => {
  afterEach(cleanup);
  it("changes the bounded cell comparison with native keyboard-equivalent controls", async () => {
    const user = userEvent.setup();
    render(<CellModelExplorer />);
    await user.selectOptions(screen.getByLabelText("Cell model"), "bacterial");
    expect(screen.getByText(/no membrane-bound nucleus/i)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Function view" }));
    await user.click(screen.getByRole("button", { name: "DNA region" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      /not inside a membrane-bound nucleus/i,
    );
    await user.click(screen.getByRole("button", { name: "Reset cell model" }));
    expect(screen.getByLabelText("Cell model")).toHaveValue("plant");
  });

  it("separates matter and energy in the linked process model", async () => {
    const user = userEvent.setup();
    render(<ProcessFlowExplorer />);
    expect(screen.getByRole("img")).toHaveAccessibleName(
      /Inputs: carbon dioxide \+ water/i,
    );
    await user.click(screen.getByRole("radio", { name: "Energy transfer" }));
    expect(screen.getByRole("img")).toHaveAccessibleName(
      /Light energy is transferred/i,
    );
    await user.click(
      screen.getByRole("radio", { name: "Cellular respiration" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      /Plants respire as well as photosynthesise/i,
    );
  });

  it("moves a declared organisation case through native zoom controls", async () => {
    const user = userEvent.setup();
    render(<OrganisationExplorer />);
    expect(document.querySelector(".organisation-zoom")).toHaveTextContent(
      /Cell:\s*skeletal muscle fibre/i,
    );
    await user.click(
      screen.getByRole("button", { name: "Zoom out one level" }),
    );
    expect(document.querySelector(".organisation-zoom")).toHaveTextContent(
      /Tissue:\s*skeletal muscle tissue/i,
    );
    await user.click(
      screen.getByRole("button", { name: "Reset organisation explorer" }),
    );
    expect(document.querySelector(".organisation-zoom")).toHaveTextContent(
      /Cell:\s*skeletal muscle fibre/i,
    );
  });
});
