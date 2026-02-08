import React, { useRef, useEffect, useState } from "react";

const MEMBERS = [
  {
    key: "gpt",
    name: "GPT",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.08)",
    glow: "rgba(16, 185, 129, 0.25)",
    glowOuter: "rgba(16, 185, 129, 0.08)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3c-2 3-3 5.5-3 9s1 6 3 9" />
        <path d="M12 3c2 3 3 5.5 3 9s-1 6-3 9" />
        <path d="M3 12h18" />
        <path d="M4.5 7h15M4.5 17h15" />
      </svg>
    ),
  },
  {
    key: "claude",
    name: "Claude",
    color: "#f97316",
    bg: "rgba(249, 115, 22, 0.08)",
    glow: "rgba(249, 115, 22, 0.25)",
    glowOuter: "rgba(249, 115, 22, 0.08)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" strokeLinecap="round">
        <path d="M7 18L12 4l5 14" />
        <path d="M9 13h6" />
        <path d="M14 13l3.5 5" />
      </svg>
    ),
  },
  {
    key: "gemini",
    name: "Gemini",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.08)",
    glow: "rgba(59, 130, 246, 0.25)",
    glowOuter: "rgba(59, 130, 246, 0.08)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.3L12 16.7l-6.2 4.5 2.4-7.3L2 9.4h7.6z" />
      </svg>
    ),
  },
];

const STATUS_TEXT = {
  idle: "Ready",
  thinking: "Thinking...",
  critiquing: "Critiquing...",
  synthesizing: "Finalizing...",
  done: "Complete",
};

export default function CouncilMembers({ phase = "idle" }) {
  const wrapRef = useRef(null);
  const memberRefs = useRef([]);
  const [beamPoints, setBeamPoints] = useState([]);

  useEffect(() => {
    if (phase !== "critiquing" && phase !== "synthesizing") {
      setBeamPoints([]);
      return;
    }
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wrapRect = wrap.getBoundingClientRect();
    const points = memberRefs.current.map((el) => {
      if (!el) return { x: 0, y: 0 };
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - wrapRect.left,
        y: r.top + r.height / 2 - wrapRect.top,
      };
    });
    const pairs = [];
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        pairs.push({
          x1: points[i].x, y1: points[i].y,
          x2: points[j].x, y2: points[j].y,
          colorA: MEMBERS[i].color, colorB: MEMBERS[j].color,
          id: `${MEMBERS[i].key}-${MEMBERS[j].key}`,
        });
      }
    }
    setBeamPoints(pairs);
  }, [phase]);

  const isActive = phase !== "idle" && phase !== "done";
  const animClass = isActive ? `council-member--${phase}` : "";

  return (
    <>
      <h3 className="council-members-title">Council Members</h3>
      <div className="council-members-wrap" ref={wrapRef}>
        {beamPoints.length > 0 && (
          <svg className="council-beams" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
            <defs>
              {beamPoints.map((b) => (
                <linearGradient key={`g-${b.id}`} id={`beam-g-${b.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={b.colorA} />
                  <stop offset="100%" stopColor={b.colorB} />
                </linearGradient>
              ))}
            </defs>
            {beamPoints.map((b) => (
              <line
                key={b.id}
                x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2}
                stroke={`url(#beam-g-${b.id})`}
                className={`council-beam-line ${phase === "critiquing" ? "council-beam-line--active" : ""}`}
              />
            ))}
          </svg>
        )}

        <div className="council-members">
          {MEMBERS.map((m, i) => (
            <div
              key={m.key}
              ref={(el) => (memberRefs.current[i] = el)}
              className={`council-member ${isActive ? "council-member--active" : ""} ${animClass}`}
              style={{
                "--member-color": m.color,
                "--member-bg": m.bg,
                "--member-glow": m.glow,
                "--member-glow-outer": m.glowOuter,
                animationDelay: `${i * 0.15}s`,
                position: "relative",
                zIndex: 1,
              }}
            >
              {/* 3D circular logo with orbit rings */}
              <div className="council-member__logo">
                <div className="council-member__orbit council-member__orbit--1" />
                <div className="council-member__orbit council-member__orbit--2" />
                <div className="council-member__logo-inner">
                  {m.icon}
                </div>
              </div>
              <span className="council-member__name">{m.name}</span>
              <span className="council-member__status">
                <span className="council-member__dot" />
                {STATUS_TEXT[phase] || "Ready"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
