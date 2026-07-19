"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    document.title = "Page error | LifeLens";
    document.querySelector<HTMLElement>("[data-route-heading]")?.focus();
  }, []);

  return (
    <div className="page-shell state-page" role="alert">
      <p className="eyebrow">Recoverable page error</p>
      <h1 tabIndex={-1} data-route-heading>This page did not load correctly.</h1>
      <p>Your local LifeLens preferences have not been removed. Try the page again or return home.</p>
      <div className="button-row">
        <button
          className="button button-primary"
          type="button"
          data-control-id="ERROR-RETRY"
          onClick={reset}
        >
          Try again
        </button>
        <Link
          className="button button-quiet"
          href="/"
          prefetch={false}
          onClick={(event) => {
            event.preventDefault();
            try {
              window.sessionStorage.setItem("lifelens:focus-route", "true");
            } catch {
              // A full document navigation remains safe without storage.
            }
            window.location.assign("/");
          }}
        >
          Return to learning map
        </Link>
      </div>
    </div>
  );
}
