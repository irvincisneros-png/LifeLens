"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type OfflineState = "not-ready" | "preparing" | "ready" | "failed" | "unsupported";

export function PwaControls() {
  const [offlineState, setOfflineState] = useState<OfflineState>("not-ready");
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [installMessage, setInstallMessage] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const updateButtonRef = useRef<HTMLButtonElement>(null);
  const controlsRef = useRef<HTMLElement>(null);
  const updateApplyRequestedRef = useRef(false);

  const prepareOffline = useCallback(async () => {
    if (!("serviceWorker" in navigator) || !navigator.serviceWorker) {
      setOfflineState("unsupported");
      return;
    }

    setOfflineState("preparing");
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      const observeInstallingWorker = (worker: ServiceWorker | null) => {
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            setWaitingWorker(registration.waiting ?? worker);
          }
        });
      };

      if (registration.waiting) setWaitingWorker(registration.waiting);
      observeInstallingWorker(registration.installing);
      registration.addEventListener("updatefound", () =>
        observeInstallingWorker(registration.installing),
      );

      const readyRegistration = await navigator.serviceWorker.ready;
      const worker = readyRegistration.active;
      if (!worker) throw new Error("No active service worker");

      const ready = await checkRequiredCache(worker);
      setOfflineState(ready ? "ready" : "failed");
    } catch {
      setOfflineState("failed");
    }
  }, []);

  useEffect(() => {
    const prepare = window.setTimeout(() => void prepareOffline(), 0);

    const captureInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", captureInstall);
    if (controlsRef.current) controlsRef.current.dataset.pwaControlsReady = "true";

    return () => {
      window.clearTimeout(prepare);
      window.removeEventListener("beforeinstallprompt", captureInstall);
    };
  }, [prepareOffline]);

  useEffect(() => {
    const reloadForUpdate = () => {
      if (!updateApplyRequestedRef.current) return;
      updateApplyRequestedRef.current = false;
      window.location.reload();
    };
    navigator.serviceWorker?.addEventListener("controllerchange", reloadForUpdate);
    return () =>
      navigator.serviceWorker?.removeEventListener("controllerchange", reloadForUpdate);
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallMessage(
      choice.outcome === "accepted"
        ? "LifeLens installation was accepted."
        : "LifeLens was not installed. You can continue in the browser.",
    );
    setInstallPrompt(null);
  };

  const applyUpdate = () => {
    if (!waitingWorker) return;
    try {
      updateApplyRequestedRef.current = true;
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
      dialogRef.current?.close();
    } catch {
      updateApplyRequestedRef.current = false;
      setInstallMessage("The update could not be applied. This version and local data remain in place.");
    }
  };

  return (
    <section
      ref={controlsRef}
      className="system-status"
      aria-labelledby="offline-heading"
      data-pwa-controls-ready="false"
    >
      <div>
        <p className="eyebrow">Device status</p>
        <h2 id="offline-heading">Offline access</h2>
      </div>

      <p className={`status-chip status-${offlineState}`} role="status" aria-live="polite">
        <span aria-hidden="true" className="status-dot" />
        {offlineState === "not-ready" && "Offline access not ready"}
        {offlineState === "preparing" && "Preparing offline access…"}
        {offlineState === "ready" && "Released learning routes ready offline"}
        {offlineState === "failed" && "Offline setup did not finish"}
        {offlineState === "unsupported" && "Offline installation is unavailable in this browser"}
      </p>

      {offlineState === "failed" && (
        <button
          className="button button-secondary"
          type="button"
          data-control-id="OFFLINE-RETRY"
          onClick={() => void prepareOffline()}
        >
          Retry offline setup
        </button>
      )}

      {installPrompt && (
        <button
          className="button button-secondary"
          type="button"
          data-control-id="PWA-INSTALL"
          onClick={() => void install()}
        >
          Install LifeLens
        </button>
      )}

      {waitingWorker && (
        <button
          ref={updateButtonRef}
          className="button button-secondary"
          type="button"
          data-control-id="PWA-UPDATE"
          onClick={() => dialogRef.current?.showModal()}
        >
          Update LifeLens
        </button>
      )}

      {installMessage && <p role="status">{installMessage}</p>}

      <dialog
        ref={dialogRef}
        aria-labelledby="update-title"
        aria-describedby="update-copy"
        onClose={() => updateButtonRef.current?.focus()}
      >
        <form method="dialog" className="dialog-card">
          <p className="eyebrow">Update available</p>
          <h2 id="update-title">Apply the new LifeLens version?</h2>
          <p id="update-copy">
            Your display preferences and local anonymous learning evidence remain on this device
            while the app reloads. Export important evidence before changing browsers or clearing site data.
          </p>
          <div className="button-row">
            <button
              className="button button-primary"
              type="button"
              data-control-id="PWA-UPDATE-APPLY"
              onClick={applyUpdate}
            >
              Apply update
            </button>
            <button
              className="button button-quiet"
              type="submit"
              data-control-id="PWA-UPDATE-POSTPONE"
            >
              Not now
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}

function checkRequiredCache(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => reject(new Error("Cache check timed out")), 4000);
    channel.port1.onmessage = (event: MessageEvent<{ ready?: boolean }>) => {
      window.clearTimeout(timeout);
      resolve(event.data.ready === true);
    };
    worker.postMessage({ type: "CHECK_CACHE" }, [channel.port2]);
  });
}
