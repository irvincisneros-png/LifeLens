"use client";

import { useCallback, useEffect, useState } from "react";
import { aboutAnchors } from "@/src/app/route-manifest";

export function AboutAnchorNavigation() {
  const [message, setMessage] = useState("");

  const focusHashTarget = useCallback(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) {
      setMessage("");
      return;
    }

    const valid = aboutAnchors.some((anchor) => anchor.id === hash);
    if (!valid) {
      document.querySelector<HTMLElement>("[data-route-heading]")?.focus();
      setMessage("That section does not exist. Showing the About page from the beginning.");
      return;
    }

    document.getElementById(hash)?.focus();
    setMessage("");
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(focusHashTarget);
    window.addEventListener("hashchange", focusHashTarget);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", focusHashTarget);
    };
  }, [focusHashTarget]);

  return (
    <>
      <nav className="anchor-navigation" aria-label="About sections">
        {aboutAnchors.map((anchor) => (
          <a
            key={anchor.id}
            href={`#${anchor.id}`}
            data-control-id={`SHELL-ABOUT-TABS:${anchor.id}`}
          >
            {anchor.label}
          </a>
        ))}
      </nav>
      <p className="anchor-message" role="status" aria-live="polite">
        {message}
      </p>
    </>
  );
}
