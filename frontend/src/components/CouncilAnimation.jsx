import React from "react";
import ParticleCanvas from "./ParticleCanvas";

const MODELS = [
  { key: "gpt", label: "GPT", color: "#10b981", angle: 270 },
  { key: "claude", label: "Claude", color: "#f97316", angle: 30 },
  { key: "gemini", label: "Gemini", color: "#3b82f6", angle: 150 },
];

/* radius of the orbit circle (px) — orbs sit on this ring */
const ORBIT_R = 100;

function orbPosition(angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(rad) * ORBIT_R, y: Math.sin(rad) * ORBIT_R };
}

export default function CouncilAnimation({ phase = "idle" }) {
  const isActive = phase !== "idle" && phase !== "done";

  return (
    <div className={`council-anim council-anim--${phase}`}>
      <ParticleCanvas />

      {/* SVG beams layer — visible during critiquing */}
      <svg className="council-anim__beams" viewBox="-160 -160 320 320">
        {/* draw lines between all pairs */}
        {MODELS.map((a, i) =>
          MODELS.slice(i + 1).map((b) => {
            const pa = orbPosition(a.angle);
            const pb = orbPosition(b.angle);
            return (
              <line
                key={`${a.key}-${b.key}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                className="beam-line"
                stroke={`url(#grad-${a.key}-${b.key})`}
              />
            );
          })
        )}
        <defs>
          {MODELS.map((a, i) =>
            MODELS.slice(i + 1).map((b) => (
              <linearGradient
                key={`grad-${a.key}-${b.key}`}
                id={`grad-${a.key}-${b.key}`}
              >
                <stop offset="0%" stopColor={a.color} />
                <stop offset="100%" stopColor={b.color} />
              </linearGradient>
            ))
          )}
        </defs>
      </svg>

      {/* Center merge glow — visible during synthesizing & done */}
      <div className="council-anim__center-glow" />

      {/* Orbit ring */}
      <div className="council-anim__orbit">
        {MODELS.map((m, i) => {
          const pos = orbPosition(m.angle);
          return (
            <div
              key={m.key}
              className={`orb orb--${m.key}`}
              style={{
                "--orb-color": m.color,
                "--orb-x": `${pos.x}px`,
                "--orb-y": `${pos.y}px`,
                animationDelay: `${i * 0.2}s`,
              }}
            >
              <div className="orb__ring" />
              <div className="orb__ring orb__ring--2" />
              <div className="orb__core" />
              <span className="orb__label">{m.label}</span>
            </div>
          );
        })}
      </div>

      {/* Done burst */}
      {phase === "done" && <div className="council-anim__burst" />}
    </div>
  );
}
