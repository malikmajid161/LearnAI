import { useEffect, useState } from "react";
import { App } from "./App";
import symbol from "./assets/brand/learnai-symbol.png";
import strings from "./shell-strings.json";
import "./startup.css";
import { GuidancePanel } from "./features/guidance/GuidancePanel";

export function StartupIntro({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(onComplete, reduced ? 150 : 2600);
    return () => {
      window.clearTimeout(timer);
    };
  }, [onComplete]);
  return (
    <main className="startup-intro" aria-label={strings.brand.en}>
      <div className="startup-halo" aria-hidden="true" />
      <div className="startup-content">
        <img
          className="startup-symbol"
          src={symbol}
          alt=""
          width="180"
          height="180"
        />
        <h1 className="startup-name">
          <span>{strings.brand.en.slice(0, -2)}</span>
          <span>{strings.brand.en.slice(-2)}</span>
        </h1>
        <p className="startup-tagline">{strings.splash_tagline.en}</p>
        <div className="startup-line" aria-hidden="true">
          <span />
        </div>
      </div>
    </main>
  );
}
export function AppEntry() {
  const [intro, setIntro] = useState(true);
  return intro ? (
    <StartupIntro onComplete={() => setIntro(false)} />
  ) : (
    <>
      <App />
      <GuidancePanel />
    </>
  );
}
