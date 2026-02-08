import React from "react";

const STAGES = [
  { key: "thinking", label: "Independent Answers" },
  { key: "critiquing", label: "Cross-Critique" },
  { key: "synthesizing", label: "Chair Synthesis" },
];

const ORDER = ["thinking", "critiquing", "synthesizing", "done"];

export default function StageIndicator({ phase }) {
  if (phase === "idle") return null;

  const currentIdx = ORDER.indexOf(phase);

  return (
    <div className="stage-indicator">
      {STAGES.map((s, i) => {
        const stageIdx = ORDER.indexOf(s.key);
        const isActive = stageIdx === currentIdx;
        const isComplete = currentIdx > stageIdx;
        const cls = isComplete ? "complete" : isActive ? "active" : "pending";

        return (
          <React.Fragment key={s.key}>
            {i > 0 && (
              <div className={`stage-connector ${isComplete ? "complete" : ""}`} />
            )}
            <div className={`stage-step stage-step--${cls}`}>
              <div className="stage-dot">
                {isComplete ? (
                  <svg viewBox="0 0 16 16" className="stage-check">
                    <path d="M3 8l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <div className="stage-dot-inner" />
                )}
              </div>
              <span className="stage-label">{s.label}</span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
