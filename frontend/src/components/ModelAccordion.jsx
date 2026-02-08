import React, { useState } from "react";

const LABELS = {
  gpt: "GPT (OpenAI)",
  claude: "Claude (Anthropic)",
  gemini: "Gemini (Google)",
};

const COLORS = {
  gpt: "var(--gpt-color)",
  claude: "var(--claude-color)",
  gemini: "var(--gemini-color)",
};

export default function ModelAccordion({ modelKey, initial, refined }) {
  const [open, setOpen] = useState(false);
  const label = LABELS[modelKey] || modelKey;
  const accentColor = COLORS[modelKey] || "var(--accent)";

  return (
    <div
      className={`accordion ${open ? "open" : ""}`}
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <button className="accordion-header" onClick={() => setOpen(!open)}>
        <span>
          <span
            className="accordion-dot"
            style={{ background: accentColor }}
          />
          {label}
        </span>
        <span className="accordion-chevron">{open ? "\u25B2" : "\u25BC"}</span>
      </button>
      {open && (
        <div className="accordion-body">
          <div className="accordion-section">
            <h4>Initial Answer</h4>
            <p>{initial || "(no response)"}</p>
          </div>
          <div className="accordion-section">
            <h4>Refined Answer (after critique)</h4>
            <p>{refined || "(no refinement)"}</p>
          </div>
        </div>
      )}
    </div>
  );
}
