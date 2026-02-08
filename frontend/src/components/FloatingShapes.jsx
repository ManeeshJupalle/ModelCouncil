import React from "react";

/* Six faces of a wireframe cube */
function CubeFaces() {
  return (
    <>
      <div className="fl-cube__face fl-cube__face--front" />
      <div className="fl-cube__face fl-cube__face--back" />
      <div className="fl-cube__face fl-cube__face--right" />
      <div className="fl-cube__face fl-cube__face--left" />
      <div className="fl-cube__face fl-cube__face--top" />
      <div className="fl-cube__face fl-cube__face--bottom" />
    </>
  );
}

export default function FloatingShapes() {
  return (
    <div className="floating-shapes" aria-hidden="true">
      {/* ── 3D Wireframe Cubes ── */}
      <div className="fl-cube fl-cube--1">
        <div className="fl-cube__inner"><CubeFaces /></div>
      </div>
      <div className="fl-cube fl-cube--2">
        <div className="fl-cube__inner"><CubeFaces /></div>
      </div>
      <div className="fl-cube fl-cube--3">
        <div className="fl-cube__inner"><CubeFaces /></div>
      </div>
      <div className="fl-cube fl-cube--4">
        <div className="fl-cube__inner"><CubeFaces /></div>
      </div>
      <div className="fl-cube fl-cube--5">
        <div className="fl-cube__inner"><CubeFaces /></div>
      </div>

      {/* ── Hexagonal Wireframes ── */}
      <div className="fl-hex fl-hex--1" />
      <div className="fl-hex fl-hex--2" />
      <div className="fl-hex fl-hex--3" />

      {/* ── Molecular Node Networks ── */}
      <svg className="fl-molecule fl-molecule--1" viewBox="0 0 160 160" fill="none">
        <circle cx="40" cy="80" r="6" stroke="rgba(59,130,246,0.6)" strokeWidth="1.5" fill="rgba(59,130,246,0.08)"/>
        <circle cx="80" cy="30" r="6" stroke="rgba(59,130,246,0.6)" strokeWidth="1.5" fill="rgba(59,130,246,0.08)"/>
        <circle cx="120" cy="80" r="6" stroke="rgba(59,130,246,0.6)" strokeWidth="1.5" fill="rgba(59,130,246,0.08)"/>
        <circle cx="80" cy="130" r="6" stroke="rgba(59,130,246,0.6)" strokeWidth="1.5" fill="rgba(59,130,246,0.08)"/>
        <circle cx="80" cy="80" r="9" stroke="rgba(139,92,246,0.7)" strokeWidth="2" fill="rgba(139,92,246,0.08)"/>
        <line x1="40" y1="80" x2="80" y2="80" stroke="rgba(59,130,246,0.35)" strokeWidth="1.2"/>
        <line x1="80" y1="30" x2="80" y2="80" stroke="rgba(59,130,246,0.35)" strokeWidth="1.2"/>
        <line x1="120" y1="80" x2="80" y2="80" stroke="rgba(59,130,246,0.35)" strokeWidth="1.2"/>
        <line x1="80" y1="130" x2="80" y2="80" stroke="rgba(59,130,246,0.35)" strokeWidth="1.2"/>
        <line x1="40" y1="80" x2="80" y2="30" stroke="rgba(59,130,246,0.2)" strokeWidth="0.8"/>
        <line x1="80" y1="30" x2="120" y2="80" stroke="rgba(59,130,246,0.2)" strokeWidth="0.8"/>
        <line x1="120" y1="80" x2="80" y2="130" stroke="rgba(59,130,246,0.2)" strokeWidth="0.8"/>
        <line x1="80" y1="130" x2="40" y2="80" stroke="rgba(59,130,246,0.2)" strokeWidth="0.8"/>
      </svg>

      <svg className="fl-molecule fl-molecule--2" viewBox="0 0 120 120" fill="none">
        <circle cx="30" cy="30" r="5" stroke="rgba(16,185,129,0.55)" strokeWidth="1.5" fill="rgba(16,185,129,0.08)"/>
        <circle cx="90" cy="30" r="5" stroke="rgba(16,185,129,0.55)" strokeWidth="1.5" fill="rgba(16,185,129,0.08)"/>
        <circle cx="90" cy="90" r="5" stroke="rgba(16,185,129,0.55)" strokeWidth="1.5" fill="rgba(16,185,129,0.08)"/>
        <circle cx="30" cy="90" r="5" stroke="rgba(16,185,129,0.55)" strokeWidth="1.5" fill="rgba(16,185,129,0.08)"/>
        <circle cx="60" cy="60" r="7" stroke="rgba(16,185,129,0.65)" strokeWidth="1.5" fill="rgba(16,185,129,0.08)"/>
        <line x1="30" y1="30" x2="60" y2="60" stroke="rgba(16,185,129,0.35)" strokeWidth="1"/>
        <line x1="90" y1="30" x2="60" y2="60" stroke="rgba(16,185,129,0.35)" strokeWidth="1"/>
        <line x1="90" y1="90" x2="60" y2="60" stroke="rgba(16,185,129,0.35)" strokeWidth="1"/>
        <line x1="30" y1="90" x2="60" y2="60" stroke="rgba(16,185,129,0.35)" strokeWidth="1"/>
        <line x1="30" y1="30" x2="90" y2="30" stroke="rgba(16,185,129,0.2)" strokeWidth="0.8"/>
        <line x1="90" y1="30" x2="90" y2="90" stroke="rgba(16,185,129,0.2)" strokeWidth="0.8"/>
        <line x1="90" y1="90" x2="30" y2="90" stroke="rgba(16,185,129,0.2)" strokeWidth="0.8"/>
        <line x1="30" y1="90" x2="30" y2="30" stroke="rgba(16,185,129,0.2)" strokeWidth="0.8"/>
      </svg>

      {/* ── Decorative 4-pointed Star ── */}
      <svg className="fl-star" viewBox="0 0 100 100" fill="none">
        <path
          d="M50 0 L55 42 L100 50 L55 58 L50 100 L45 58 L0 50 L45 42 Z"
          stroke="rgba(245,166,35,0.5)"
          strokeWidth="1"
          fill="rgba(245,166,35,0.04)"
        />
        <path
          d="M50 10 L54 43 L90 50 L54 57 L50 90 L46 57 L10 50 L46 43 Z"
          stroke="rgba(245,166,35,0.25)"
          strokeWidth="0.5"
          fill="none"
        />
      </svg>

      {/* ── Small Floating Diamonds ── */}
      <div className="fl-diamond fl-diamond--1" />
      <div className="fl-diamond fl-diamond--2" />
      <div className="fl-diamond fl-diamond--3" />
      <div className="fl-diamond fl-diamond--4" />
      <div className="fl-diamond fl-diamond--5" />
      <div className="fl-diamond fl-diamond--6" />
      <div className="fl-diamond fl-diamond--7" />

      {/* ── Lens Flares ── */}
      <div className="fl-flare fl-flare--1" />
      <div className="fl-flare fl-flare--2" />
    </div>
  );
}
