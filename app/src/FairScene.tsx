import type { CSSProperties } from "react";

export function FairScene({ phase = 2, position = 1 }: { phase?: number; position?: number }) {
  const walked = Math.min(1, Math.max(0, position));
  const count = phase > 0 ? 4 : Math.floor(walked * 4);
  return (
    <div className="fair-illustration" data-phase={phase} aria-hidden="true">
      <span className="fair-hill" />
      <div className="fair-booth"><span /><span /></div>
      <div className="fair-arch"><span className="fair-door" /><span className="fair-door" /></div>
      <div className="fair-visitors">
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index} className="fair-visitor"
            style={{ "--walk": phase > 0 ? 1 : Math.max(0, Math.min(1, walked * 1.85 - index * .28)) } as CSSProperties}>
            <i /><i /><i />
          </span>
        ))}
      </div>
      <div className="fair-tally">
        {Array.from({ length: 4 }, (_, index) => <i key={index} data-marked={index < count} />)}
      </div>
    </div>
  );
}
