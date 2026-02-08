import React from "react";

const CrownIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 20h20M4 17l2-12 4 5 2-6 2 6 4-5 2 12"/>
  </svg>
);

export default function FinalAnswerCard({ title, answer, variant = "council" }) {
  const cardClass = variant === "single"
    ? "final-answer-card single-answer-card"
    : "final-answer-card";

  return (
    <div className={cardClass}>
      <h2 className="card-title">
        {variant === "council" && <CrownIcon />}
        {title}
      </h2>
      <div className="card-body">{answer}</div>
    </div>
  );
}
