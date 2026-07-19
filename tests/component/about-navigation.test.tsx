import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AboutAnchorNavigation } from "@/src/components/AboutAnchorNavigation";
import Loading from "@/app/loading";

describe("About section navigation", () => {
  it("renders only the four stable anchor controls", () => {
    render(<AboutAnchorNavigation />);
    expect(screen.getByRole("navigation", { name: "About sections" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Sources",
      "Limitations",
      "Accessibility",
      "Privacy",
    ]);
  });
});

describe("shell loading state", () => {
  it("is named, busy and understandable", () => {
    render(<Loading />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Loading this page");
  });
});
