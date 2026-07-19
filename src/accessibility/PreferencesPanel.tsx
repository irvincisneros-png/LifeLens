"use client";

import { usePreferences } from "./PreferencesProvider";

export function PreferencesPanel() {
  const { preferences, update } = usePreferences();

  return (
    <details className="preferences" data-testid="preferences-panel">
      <summary>Display preferences</summary>
      <div className="preference-grid">
        <label className="check-row">
          <input
            data-control-id="PREF-MOTION"
            type="checkbox"
            aria-label="Reduce motion"
            checked={preferences.reduceMotion}
            onChange={(event) => update({ reduceMotion: event.currentTarget.checked })}
          />
          <span>
            <strong>Reduce motion</strong>
            <small>Uses gentler transitions.</small>
          </span>
        </label>

        <label className="check-row">
          <input
            data-control-id="PREF-GRAPHICS"
            type="checkbox"
            aria-label="Use low graphics"
            checked={preferences.lowGraphics}
            onChange={(event) => update({ lowGraphics: event.currentTarget.checked })}
          />
          <span>
            <strong>Use low graphics</strong>
            <small>Simplifies decorative presentation only.</small>
          </span>
        </label>

        <label className="select-row">
          <span>
            <strong>Text size</strong>
            <small>Browser zoom continues to work normally.</small>
          </span>
          <select
            data-control-id="PREF-TEXT"
            aria-label="Text size"
            value={preferences.textSize}
            onChange={(event) =>
              update({ textSize: event.currentTarget.value as "default" | "large" })
            }
          >
            <option value="default">Default</option>
            <option value="large">Large</option>
          </select>
        </label>
      </div>
    </details>
  );
}
