import React from "react";

const SparkleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z"/>
    <path d="M18 14l.7 2.3L21 17l-2.3.7L18 20l-.7-2.3L15 17l2.3-.7L18 14z"/>
  </svg>
);

/* Decorative toolbar icons matching the reference design */
const ToolbarBtn = ({ children, title }) => (
  <button type="button" className="toolbar-btn" title={title} tabIndex={-1}>
    {children}
  </button>
);

function Toolbar() {
  return (
    <div className="question-toolbar">
      <div className="question-toolbar__icons">
        <ToolbarBtn title="Power">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 3v9"/>
            <path d="M18.36 6.64A9 9 0 1 1 5.64 6.64"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Code">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6"/>
            <polyline points="8 6 2 12 8 18"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Terminal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
        </ToolbarBtn>
        <span className="toolbar-divider" />
        <ToolbarBtn title="Rewind">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="19 20 9 12 19 4"/>
            <line x1="5" y1="19" x2="5" y2="5"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Pause">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="6" y="4" width="4" height="16"/>
            <rect x="14" y="4" width="4" height="16"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn title="Forward">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 4 15 12 5 20"/>
            <line x1="19" y1="5" x2="19" y2="19"/>
          </svg>
        </ToolbarBtn>
      </div>
    </div>
  );
}

export default function QuestionForm({ value, onChange, onSubmit, loading, mode }) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onSubmit();
  };

  const placeholder = mode === "council"
    ? "Ask the Council a complex question..."
    : "Ask a question...";

  const buttonText = loading
    ? "Processing..."
    : mode === "council"
      ? "Initiate Consensus"
      : "Generate";

  return (
    <div className="question-form">
      <div className="question-input-wrap">
        <textarea
          className="question-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          maxLength={5000}
          disabled={loading}
        />
        <div className="question-form__bottom">
          <Toolbar />
          <button
            className="submit-btn"
            onClick={onSubmit}
            disabled={loading || !value.trim()}
          >
            <SparkleIcon />
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
