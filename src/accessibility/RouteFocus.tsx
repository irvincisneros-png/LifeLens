"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { routeFor } from "@/src/app/route-manifest";

export function RouteFocus() {
  const pathname = usePathname();
  const firstRender = useRef(true);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const route = routeFor(pathname ?? "/");
    document.title = route?.title ?? "Page not found | LifeLens";

    if (firstRender.current) {
      firstRender.current = false;
      let requestedFocus = false;
      try {
        requestedFocus = window.sessionStorage.getItem("lifelens:focus-route") === "true";
        window.sessionStorage.removeItem("lifelens:focus-route");
      } catch {
        requestedFocus = false;
      }
      if (!requestedFocus) return;
    }

    const heading = document.querySelector<HTMLElement>("[data-route-heading]");
    if (heading) heading.focus({ preventScroll: true });
    if (statusRef.current) statusRef.current.textContent = route?.label ?? "Page not found";
  }, [pathname]);

  return <div ref={statusRef} className="visually-hidden" role="status" aria-live="polite" />;
}
