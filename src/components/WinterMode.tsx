import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PiSnowflake } from "react-icons/pi";
import { useMotionPreferences } from "./motion/MotionPreferences";
import WinterWeather from "./WinterWeather";
import "./winter.css";

const storageKey = "krish-winter";
const defaultSnowfall = 35;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function readWinterPreference() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null && saved !== "off" && /^\d{1,3}$/.test(saved)) {
      const snowfall = Number(saved);
      if (snowfall <= 100) return { enabled: true, snowfall };
    }
  } catch {
    // The control remains usable when storage is unavailable.
  }
  return { enabled: false, snowfall: defaultSnowfall };
}

export default function WinterMode() {
  const [{ enabled, snowfall }, setPreference] = useState(readWinterPreference);
  const [open, setOpen] = useState(false);
  const [entrance, setEntrance] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const controlRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { isDesktop } = useMotionPreferences();
  const finishEntrance = useCallback(() => setEntrance(false), []);

  useEffect(() => {
    const query = window.matchMedia(reducedMotionQuery);
    const updatePreference = () => {
      setReduceMotion(query.matches);
      if (query.matches) setEntrance(false);
    };
    updatePreference();
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-winter", enabled);
    return () => document.documentElement.removeAttribute("data-winter");
  }, [enabled]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, enabled ? String(snowfall) : "off");
    } catch {
      // The current page still reflects the preference.
    }
  }, [enabled, snowfall]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!controlRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function activateControl() {
    if (enabled) {
      setOpen((previous) => !previous);
      return;
    }
    setEntrance(!reduceMotion);
    setPreference({ enabled: true, snowfall });
  }

  function turnOff() {
    setOpen(false);
    setEntrance(false);
    setPreference({ enabled: false, snowfall });
    buttonRef.current?.focus();
  }

  return (
    <div ref={controlRef}>
      <button
        ref={buttonRef}
        type="button"
        className="theme-toggle winter-toggle"
        aria-label={enabled ? "Winter mode settings" : "Turn on winter mode"}
        title={enabled ? "Winter mode settings" : "Turn on winter mode"}
        aria-expanded={enabled ? open : undefined}
        aria-controls={open ? "winter-settings" : undefined}
        onClick={activateControl}
      >
        <span className="theme-toggle-icon" aria-hidden="true"><PiSnowflake /></span>
      </button>
      {open && (
        <div id="winter-settings" className="winter-settings" role="group" aria-label="Winter mode settings">
          {reduceMotion ? <p>Snowfall is paused by your motion preference.</p> : (
            <div className="winter-snowfall">
              <label htmlFor="winter-snowfall">Snowfall</label>
              <output htmlFor="winter-snowfall">{snowfall === 0 ? "Off" : `${snowfall}%`}</output>
              <input
                id="winter-snowfall"
                type="range"
                min={0}
                max={100}
                step={5}
                value={snowfall}
                aria-valuetext={snowfall === 0 ? "Off" : `${snowfall}%`}
                onChange={(event) => setPreference({ enabled: true, snowfall: Number(event.target.value) })}
              />
            </div>
          )}
          <button type="button" className="winter-off" onClick={turnOff}>Turn off winter mode</button>
        </div>
      )}
      {enabled && !reduceMotion && (entrance || snowfall > 0) && createPortal(
        <WinterWeather entrance={entrance} snowfall={snowfall} compact={!isDesktop} onEntranceEnd={finishEntrance} />,
        document.body,
      )}
    </div>
  );
}
