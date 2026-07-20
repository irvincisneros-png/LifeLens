"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type GameSound = "success" | "wrong" | "unlock" | "completion" | "reset";

const MUTE_STORAGE_KEY = "lifelens.game-audio-muted";

const soundPatterns: Readonly<Record<GameSound, Readonly<{
  frequencies: readonly number[];
  duration: number;
  gap: number;
  type: OscillatorType;
}>>> = {
  success: { frequencies: [440, 660], duration: 0.1, gap: 0.07, type: "sine" },
  wrong: { frequencies: [190, 145], duration: 0.12, gap: 0.06, type: "sawtooth" },
  unlock: { frequencies: [330, 440, 554], duration: 0.09, gap: 0.055, type: "triangle" },
  completion: { frequencies: [523, 659, 784, 1047], duration: 0.13, gap: 0.065, type: "sine" },
  reset: { frequencies: [300, 220], duration: 0.1, gap: 0.06, type: "triangle" },
};

type AudioContextConstructor = new () => AudioContext;
type AudioCapableWindow = Window & typeof globalThis & { webkitAudioContext?: AudioContextConstructor };

function audioConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const audioWindow = window as AudioCapableWindow;
  return audioWindow.AudioContext ?? audioWindow.webkitAudioContext ?? null;
}

function emitPattern(context: AudioContext, sound: GameSound): void {
  const pattern = soundPatterns[sound];
  const start = context.currentTime + 0.012;
  pattern.frequencies.forEach((frequency, index) => {
    const toneStart = start + index * (pattern.duration + pattern.gap);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = pattern.type;
    oscillator.frequency.setValueAtTime(frequency, toneStart);
    gain.gain.setValueAtTime(0.0001, toneStart);
    gain.gain.exponentialRampToValueAtTime(sound === "wrong" ? 0.025 : 0.035, toneStart + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, toneStart + pattern.duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(toneStart);
    oscillator.stop(toneStart + pattern.duration + 0.015);
  });
}

export function useGameAudio() {
  const [muted, setMuted] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    let storedMute = false;
    try { storedMute = window.localStorage.getItem(MUTE_STORAGE_KEY) === "true"; }
    catch { /* Keep the default sound-on state when storage is unavailable. */ }
    // Hydrate the browser-only preference after the server-safe sound-on render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMuted(storedMute);
    return () => {
      const context = contextRef.current;
      contextRef.current = null;
      if (context && context.state !== "closed") void context.close().catch(() => undefined);
    };
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      try { window.localStorage.setItem(MUTE_STORAGE_KEY, String(next)); }
      catch { /* Audio remains usable without preference persistence. */ }
      return next;
    });
  }, []);

  const play = useCallback((sound: GameSound) => {
    if (muted) return;
    const AudioContextClass = audioConstructor();
    if (!AudioContextClass) return;
    try {
      const context = contextRef.current ?? new AudioContextClass();
      contextRef.current = context;
      if (context.state === "suspended") {
        void context.resume().then(() => emitPattern(context, sound)).catch(() => undefined);
      } else if (context.state !== "closed") {
        emitPattern(context, sound);
      }
    } catch {
      // Sound is optional. Visual and text feedback remain complete.
    }
  }, [muted]);

  return { muted, toggleMuted, play } as const;
}
