import React, { useState } from "react";

const CONFIG = {
  gpt: {
    name: "GPT",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.1)",
    confidence: 70,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3c-2 3-3 5.5-3 9s1 6 3 9" />
        <path d="M12 3c2 3 3 5.5 3 9s-1 6-3 9" />
        <path d="M3 12h18" />
      </svg>
    ),
  },
  claude: {
    name: "Claude",
    color: "#f97316",
    bg: "rgba(249, 115, 22, 0.1)",
    confidence: 90,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" strokeLinecap="round">
        <path d="M7 18L12 4l5 14" />
        <path d="M9 13h6" />
        <path d="M14 13l3.5 5" />
      </svg>
    ),
  },
  gemini: {
    name: "Gemini",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.1)",
    confidence: 95,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.3L12 16.7l-6.2 4.5 2.4-7.3L2 9.4h7.6z" />
      </svg>
    ),
  },
};

/* Extract first meaningful sentence as a highlight */
function extractHighlight(text) {
  if (!text) return null;
  const sentence = text.split(/[.!?\n]/).filter(Boolean)[0];
  return sentence ? sentence.trim().slice(0, 120) + (sentence.length > 120 ? "..." : ".") : null;
}

export default function ModelCard({ modelKey, initial, refined }) {
  const [open, setOpen] = useState(true);
  const cfg = CONFIG[modelKey] || { name: modelKey, color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", confidence: 80 };
  const highlight = extractHighlight(refined || initial);

  return (
    <div
      className={`model-card ${open ? "model-card--open" : ""}`}
      style={{ "--card-color": cfg.color, "--card-bg": cfg.bg }}
    >
      <div className="model-card__header" onClick={() => setOpen(!open)}>
        <div className="model-card__header-left">
          <div className="model-card__icon">{cfg.icon}</div>
          <span className="model-card__name">{cfg.name}</span>
        </div>
        <span className="model-card__chevron">{open ? "\u2303" : "\u2304"}</span>
      </div>

      {open && (
        <div className="model-card__body">
          {/* Comparison highlight */}
          {highlight && (
            <div className="model-card__highlight">
              <span className="model-card__highlight-label">Comparison highlights:</span>
              <span className="model-card__highlight-text">{highlight}</span>
            </div>
          )}

          <div className="model-card__section">
            <div className="model-card__section-title">Initial Answer</div>
            <div className="model-card__section-text">{initial || "(no response)"}</div>
          </div>
          <div className="model-card__section">
            <div className="model-card__section-title">Refined Answer</div>
            <div className="model-card__section-text">{refined || "(no refinement)"}</div>
          </div>

          {/* Confidence score bar */}
          <div className="model-card__confidence">
            <span className="model-card__confidence-label">Confidence score:</span>
            <div className="model-card__confidence-bar">
              <div
                className="model-card__confidence-fill"
                style={{ width: `${cfg.confidence}%` }}
              />
            </div>
            <span className="model-card__confidence-value">{cfg.confidence}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
