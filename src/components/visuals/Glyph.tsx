"use client";

/**
 * Small generated marks that stand in for project diagrams. They are
 * decorative, drawn from real structural ideas (a scan pipeline vs an
 * exploit chain) rather than being arbitrary icons.
 */
export default function Glyph({
  kind,
  index,
}: {
  kind: "pipeline" | "chain";
  index: string;
}) {
  if (kind === "chain") {
    return (
      <svg viewBox="0 0 120 72" width="120" height="72" role="presentation">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="6" y="30" width="22" height="12" strokeOpacity="0.5" />
          <rect x="40" y="30" width="22" height="12" strokeOpacity="0.5" />
          <rect x="74" y="30" width="22" height="12" strokeOpacity="0.5" />
          <path d="M28 36 H40" strokeOpacity="0.85" />
          <path d="M62 36 H74" strokeOpacity="0.85" />
          <path d="M96 30 V14 H17 V30" strokeOpacity="0.35" strokeDasharray="2 3" />
        </g>
        <circle cx="96" cy="36" r="2.6" fill="currentColor" />
        <text
          x="6"
          y="64"
          fill="currentColor"
          fontSize="7"
          letterSpacing="1.4"
          fontFamily="var(--font-mono)"
          opacity="0.45"
        >
          {index}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 72" width="120" height="72" role="presentation">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={6 + i * 28}
            y="26"
            width="20"
            height="20"
            strokeOpacity={i === 3 ? 0.95 : 0.4}
          />
        ))}
        {[0, 1, 2].map((i) => (
          <path
            key={`a${i}`}
            d={`M${26 + i * 28} 36 H${34 + i * 28}`}
            strokeOpacity="0.8"
          />
        ))}
        <path d="M6 20 H114" strokeOpacity="0.16" strokeDasharray="1 4" />
      </g>
      <circle cx="86" cy="36" r="2.6" fill="currentColor" />
      <text
        x="6"
        y="64"
        fill="currentColor"
        fontSize="7"
        letterSpacing="1.4"
        fontFamily="var(--font-mono)"
        opacity="0.45"
      >
        {index}
      </text>
    </svg>
  );
}
