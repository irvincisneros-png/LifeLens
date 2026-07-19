"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Native document navigation avoids vinext RSC history failures in WebKit. */

import { usePathname } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { RouteFocus } from "@/src/accessibility/RouteFocus";
import { PreferencesPanel } from "@/src/accessibility/PreferencesPanel";
import { PreferencesProvider, usePreferences } from "@/src/accessibility/PreferencesProvider";
import { exposedRoutes } from "@/src/app/route-manifest";
import { PwaControls } from "@/src/offline/PwaControls";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider>
      <ShellContent>{children}</ShellContent>
    </PreferencesProvider>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({ path: pathname, open: false });
  const menuOpen = menuState.path === pathname && menuState.open;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { warning } = usePreferences();

  const closeMenu = () => {
    setMenuState({ path: pathname, open: false });
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <a className="skip-link" href="#main-content" data-control-id="SHELL-SKIP">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a
            className="brand"
            href="/"
            aria-label="LifeLens home"
            data-control-id="SHELL-HOME"
            onClick={markNativeRouteNavigation}
          >
            <span className="brand-mark" aria-hidden="true">
              <span />
            </span>
            <span>
              <strong>LifeLens</strong>
              <small>Year 7 science</small>
            </span>
          </a>

          <button
            ref={menuButtonRef}
            className="menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            data-control-id="SHELL-MENU"
            onClick={() =>
              setMenuState((current) => ({ path: pathname, open: !(
                current.path === pathname && current.open
              ) }))
            }
            onKeyDown={(event) => {
              if (event.key === "Escape" && menuOpen) {
                event.preventDefault();
                closeMenu();
              }
            }}
          >
            <span aria-hidden="true">{menuOpen ? "×" : "≡"}</span>
          </button>

          <nav
            id="primary-navigation"
            className="primary-navigation"
            aria-label="Primary navigation"
            data-open={menuOpen}
            onKeyDown={(event) => {
              if (event.key === "Escape" && menuOpen) {
                event.preventDefault();
                closeMenu();
              }
            }}
          >
            {exposedRoutes
              .filter((route) => route.navigation)
              .map((route) => (
                <a
                  key={route.path}
                  href={route.path}
                  aria-current={pathname === route.path ? "page" : undefined}
                  data-control-id={`SHELL-NAV:${route.path === "/" ? "home" : route.path.slice(1)}`}
                  onClick={(event) => {
                    markNativeRouteNavigation(event);
                    setMenuState({ path: route.path, open: false });
                  }}
                >
                  {route.label}
                </a>
              ))}
          </nav>
        </div>
      </header>

      {warning && (
        <div className="storage-warning" role="alert">
          <strong>Session-only storage.</strong> {warning}
        </div>
      )}

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <p className="eyebrow">LifeLens foundation</p>
            <p className="footer-copy">
              An anonymous, local-first learning environment for NSW Year 7 science.
            </p>
            <a
              href="/about#privacy"
              data-control-id="CONTEXT-LINK:privacy"
              onClick={markNativeRouteNavigation}
            >
              Read the privacy approach
            </a>
          </div>
          <PreferencesPanel />
          <PwaControls />
        </div>
        <p className="stage-note">Release candidate 1 · learning modules, teacher-review-only practical/dossier records and separate local practice guidance are available for review; practice attempts never become Progress evidence. Human sign-off is pending.</p>
      </footer>
      <RouteFocus />
    </>
  );
}

function markRouteNavigation() {
  try {
    window.sessionStorage.setItem("lifelens:focus-route", "true");
  } catch {
    // Route navigation remains valid when storage is unavailable.
  }
}

function markNativeRouteNavigation(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  markRouteNavigation();
}
