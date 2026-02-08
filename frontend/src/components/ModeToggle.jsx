import React from "react";

const SingleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
);

const CouncilIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="3"/>
    <circle cx="5" cy="19" r="3"/>
    <circle cx="19" cy="19" r="3"/>
    <line x1="12" y1="8" x2="5" y2="16"/>
    <line x1="12" y1="8" x2="19" y2="16"/>
    <line x1="5" y1="19" x2="19" y2="19"/>
  </svg>
);

export default function ModeToggle({ mode, onChange }) {
  const isCouncil = mode === "council";

  return (
    <div className="mode-toggle-wrap">
      <div className="mode-toggle">
        <span
          className={`mode-toggle__label ${!isCouncil ? "mode-toggle__label--active" : ""}`}
          onClick={() => onChange("single")}
        >
          <SingleIcon />
          Single Insight
        </span>

        <button
          className="mode-toggle__switch"
          onClick={() => onChange(isCouncil ? "single" : "council")}
          aria-label="Toggle mode"
        >
          <span className={`mode-toggle__thumb ${isCouncil ? "mode-toggle__thumb--right" : ""}`} />
        </button>

        <span
          className={`mode-toggle__label ${isCouncil ? "mode-toggle__label--active" : ""}`}
          onClick={() => onChange("council")}
        >
          <CouncilIcon />
          Model Council
        </span>
      </div>
    </div>
  );
}
