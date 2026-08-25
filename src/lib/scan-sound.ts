import { useEffect, useState } from "react";

const STORAGE_KEY = "grostock.scan-sound";

let audioCtx: AudioContext | null = null;

function getAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  audioCtx ??= new Ctor();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

export function unlockScanSound(): void {
  getAudio();
}

export function isScanSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) !== "off";
}

export function setScanSoundEnabled(on: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  if (on) unlockScanSound();
}

function beep(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gain: number,
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

type Note = {
  freq: number;
  delay: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
};

function playNotes(notes: Note[]): void {
  if (!isScanSoundEnabled()) return;
  const ctx = getAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const note of notes) {
    beep(ctx, note.freq, t + note.delay, note.dur, note.type ?? "sine", note.gain ?? 0.07);
  }
}

/** Short scanner “ติ๊ด”. */
function playTick(): void {
  playNotes([{ freq: 1760, delay: 0, dur: 0.055, type: "square", gain: 0.04 }]);
}

/** POS: added to cart. */
export function playPosCartOk(): void {
  playTick();
}

/** POS: barcode not in catalog — falling tone. */
export function playPosNotFound(): void {
  playNotes([
    { freq: 392, delay: 0, dur: 0.09, gain: 0.06 },
    { freq: 294, delay: 0.08, dur: 0.12, gain: 0.055 },
  ]);
}

/** POS: found but no stock — two low buzzes. */
export function playPosOutOfStock(): void {
  playNotes([
    { freq: 165, delay: 0, dur: 0.07, type: "square", gain: 0.035 },
    { freq: 165, delay: 0.11, dur: 0.08, type: "square", gain: 0.03 },
  ]);
}

/** Catalog: barcode filled into the form. */
export function playCatalogFilled(): void {
  playTick();
}

/** Catalog: barcode already exists — dissonant warning. */
export function playCatalogDuplicate(): void {
  playNotes([
    { freq: 523, delay: 0, dur: 0.12, type: "triangle", gain: 0.05 },
    { freq: 554, delay: 0, dur: 0.12, type: "triangle", gain: 0.045 },
    { freq: 196, delay: 0.12, dur: 0.14, type: "sine", gain: 0.05 },
  ]);
}

export function useScanSound() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(isScanSoundEnabled());
    const unlock = () => unlockScanSound();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  function toggle() {
    const next = !enabled;
    setScanSoundEnabled(next);
    setEnabled(next);
    if (next) playPosCartOk();
  }

  return { enabled, toggle };
}
