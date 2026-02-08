import React from "react";

export default function CouncilSummary({ summary }) {
  if (!summary) return null;

  const { consensus, disagreements, notable_contributions } = summary;
  const hasContent =
    consensus?.length || disagreements?.length || notable_contributions?.length;

  if (!hasContent) return null;

  return (
    <div className="card council-summary">
      <h2 className="card-title">Council Summary</h2>

      {consensus?.length > 0 && (
        <div className="summary-section">
          <h3>Consensus</h3>
          <ul>
            {consensus.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {disagreements?.length > 0 && (
        <div className="summary-section">
          <h3>Disagreements</h3>
          <ul>
            {disagreements.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {notable_contributions?.length > 0 && (
        <div className="summary-section">
          <h3>Notable Contributions</h3>
          <ul>
            {notable_contributions.map((c, i) => (
              <li key={i}>
                <strong>{c.model?.toUpperCase()}:</strong> {c.point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
