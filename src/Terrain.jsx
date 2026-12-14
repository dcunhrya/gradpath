import React from "react";

// Project a regular mesh over a sum of Gaussian hills, painting back to front.
function point(i, j) {
  const x = i * 13 + j * 4 - 135;
  const hill = (cx, cy, width, depth) =>
    Math.exp(-(((x - cx) / width) ** 2 + ((j - cy) / depth) ** 2));
  const height =
    138 * hill(416, 16, 107, 12) +
    78 * hill(184, 23, 103, 11) +
    84 * hill(630, 26, 100, 13) +
    36 * hill(365, 44, 137, 9);
  return [x, +(132 + 3.55 * j - height).toFixed(1)];
}
const rows = Array.from({ length: 43 }, (_, j) =>
  Array.from({ length: 65 }, (_, i) => point(i, j)),
);
const [x, y] = point(38, 16);
export default React.memo(function Terrain() {
  return (
    <svg
      className="terrain"
      viewBox="0 0 650 245"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="land" x2="0" y2="1">
          <stop stopColor="var(--hill)" />
          <stop offset="1" stopColor="var(--sand)" />
        </linearGradient>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill="currentColor" opacity=".32" />
        </pattern>
      </defs>
      <path d="M0 0h650v245H0z" fill="url(#dots)" />
      {rows.slice(1).map((row, j) => (
        <g
          key={j}
          stroke="currentColor"
          strokeWidth=".72"
          strokeLinejoin="round"
        >
          <polygon
            fill="url(#land)"
            points={[...rows[j], ...row.slice().reverse()].join(" ")}
          />
          <path d={row.map((p, i) => "M" + rows[j][i] + "L" + p).join("")} />
        </g>
      ))}
      <g transform={`translate(${x} ${y})`}>
        <path d="M0 0v-34" stroke="var(--ink)" strokeWidth="2.3" />
        <path d="M1-34 28-26 1-18Z" fill="#f45116" />
        <circle r="4" fill="var(--ink)" />
      </g>
    </svg>
  );
});
