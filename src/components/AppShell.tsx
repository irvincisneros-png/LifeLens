"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Native document navigation avoids vinext RSC history failures in WebKit. */

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { RouteFocus } from "@/src/accessibility/RouteFocus";
import { PreferencesPanel } from "@/src/accessibility/PreferencesPanel";
import { PreferencesProvider, usePreferences } from "@/src/accessibility/PreferencesProvider";
import {
  exposedRoutes,
  navGroups,
  type NavGroupId,
} from "@/src/app/route-manifest";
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
  const miniGameSurface = pathname === "/play" || pathname.startsWith("/play/");
  const [menuState, setMenuState] = useState({ path: pathname, open: false });
  const [openGroup, setOpenGroup] = useState<NavGroupId | null>(null);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const menuOpen = menuState.path === pathname && menuState.open;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const groupButtonRefs = useRef<Partial<Record<NavGroupId, HTMLButtonElement>>>({});
  const { warning } = usePreferences();
  const currentGroup = navGroups.find((group) =>
    group.paths.some((path) => path === pathname),
  );

  const closeMenu = useCallback(() => {
    setMenuState({ path: pathname, open: false });
    setOpenGroup(null);
    menuButtonRef.current?.focus();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !openGroup) return;
    const navigation = navigationRef.current;
    if (!navigation) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (menuOpen) {
          closeMenu();
        } else if (openGroup) {
          const trigger = groupButtonRefs.current[openGroup];
          setOpenGroup(null);
          // Keep the disclosure trigger as the keyboard user's position after
          // its panel closes. Document-level handling is needed because WebKit
          // does not reliably bubble Escape from a desktop disclosure panel.
          trigger?.focus();
        }
        return;
      }
      if (event.key !== "Tab" || !window.matchMedia("(max-width: 56rem)").matches)
        return;
      const focusable = [menuButtonRef.current, ...navigation.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href]:not([hidden])',
      )].filter((item): item is HTMLElement => Boolean(item && item.offsetParent));
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable.at(-1)!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeMenu, menuOpen, openGroup]);

  useEffect(() => {
    const updateHeader = () => setHeaderScrolled(window.scrollY > 12);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    const rhythm = document.querySelector<HTMLElement>(".rhythm-nav");
    if (!rhythm) return;
    const links = [...rhythm.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
    const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter((section): section is HTMLElement => Boolean(section));
    if (sections.length === 0) return;
    const markCurrent = (id: string) => links.forEach((link) => {
      if (link.hash === `#${id}`) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    markCurrent(sections[0]!.id);
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target.id) markCurrent(visible.target.id);
    }, { rootMargin: "-24% 0px -62%", threshold: [0, 0.1, 0.35] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content" data-control-id="SHELL-SKIP">
        Skip to main content
      </a>
      <header className="site-header" data-scrolled={headerScrolled || undefined}>
        <div className="header-inner">
          <a
            className="brand"
            href={miniGameSurface ? "/play" : "/"}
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

          {miniGameSurface ? (
            <nav className="mini-game-navigation" aria-label="Mini-game navigation">
              <a
                href="/play"
                aria-current={pathname === "/play" ? "page" : undefined}
                data-control-id="SHELL-NAV:play"
                onClick={markNativeRouteNavigation}
              >
                All mini-games
              </a>
            </nav>
          ) : (
            <>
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
            ref={navigationRef}
            id="primary-navigation"
            className="primary-navigation"
            aria-label="Primary navigation"
            data-open={menuOpen}
          >
            {navGroups.map((group) => {
              const expanded = openGroup === group.id;
              const isCurrent = currentGroup?.id === group.id;
              return (
                <div
                  className="navigation-group"
                  data-current={isCurrent || undefined}
                  key={group.id}
                >
                  <button
                    ref={(element) => {
                      if (element) groupButtonRefs.current[group.id] = element;
                      else delete groupButtonRefs.current[group.id];
                    }}
                    className="navigation-group-trigger"
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`navigation-group-${group.id}`}
                    aria-current={isCurrent ? "true" : undefined}
                    data-control-id={`SHELL-NAV:group-${group.id}`}
                    onClick={() => setOpenGroup(expanded ? null : group.id)}
                  >
                    {group.label}
                    <span aria-hidden="true">⌄</span>
                  </button>
                  <div
                    id={`navigation-group-${group.id}`}
                    className="navigation-group-panel"
                    hidden={!expanded}
                  >
                    {group.paths.map((path) => {
                      const route = exposedRoutes.find(
                        (candidate) => candidate.path === path,
                      )!;
                      return (
                        <a
                          key={route.path}
                          href={route.path}
                          aria-current={pathname === route.path ? "page" : undefined}
                          data-control-id={`SHELL-NAV:${route.path === "/" ? "home" : route.path.slice(1)}`}
                          onClick={(event) => {
                            markNativeRouteNavigation(event);
                            setOpenGroup(null);
                            setMenuState({ path: route.path, open: false });
                          }}
                        >
                          {route.shortLabel}
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
            </>
          )}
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

      {miniGameSurface ? (
        <footer className="site-footer mini-game-footer">
          <p><strong>LifeLens</strong> · Visual Year 7 science mini-games</p>
        </footer>
      ) : (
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
        <p className="stage-note">LifeLens is an anonymous lesson companion. Mini-game attempts stay on this device and never become Progress evidence.</p>
      </footer>
      )}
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
