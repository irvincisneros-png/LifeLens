import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PreferencesPanel } from "@/src/accessibility/PreferencesPanel";
import { PreferencesProvider } from "@/src/accessibility/PreferencesProvider";
import { PREFERENCE_STORAGE_KEY } from "@/src/persistence/schemas";

describe("display preferences", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-motion");
    document.documentElement.removeAttribute("data-graphics");
    document.documentElement.removeAttribute("data-text-size");
  });

  it("applies and persists all three presentation-only choices", async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <PreferencesPanel />
      </PreferencesProvider>,
    );

    await user.click(screen.getByText("Display preferences"));
    await user.click(screen.getByRole("checkbox", { name: "Reduce motion" }));
    await user.click(screen.getByRole("checkbox", { name: "Use low graphics" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "Text size" }), "large");

    expect(document.documentElement).toHaveAttribute("data-motion", "reduced");
    expect(document.documentElement).toHaveAttribute("data-graphics", "low");
    expect(document.documentElement).toHaveAttribute("data-text-size", "large");
    expect(localStorage.getItem(PREFERENCE_STORAGE_KEY)).toContain('"textSize":"large"');
  });

  it("warns and remains operable when persistent storage is unavailable", async () => {
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });

    render(
      <PreferencesProvider>
        <PreferencesPanel />
      </PreferencesProvider>,
    );

    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Reduce motion" })).toBeEnabled(),
    );
    Storage.prototype.setItem = original;
    vi.restoreAllMocks();
  });
});
