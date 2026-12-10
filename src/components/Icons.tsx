import React from "react";

const base = {
  width: 12,
  height: 12,
  viewBox: "0 0 12 12",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const ArrowRight: React.FC<{ className?: string }> = ({ className }) => (
  <svg {...base} className={className ? `icon ${className}` : "icon"}>
    <path d="M1.5 6h9M7 2.5 10.5 6 7 9.5" />
  </svg>
);

export const ArrowUpRight: React.FC<{ className?: string }> = ({ className }) => (
  <svg {...base} className={className ? `icon ${className}` : "icon"}>
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

export const ArrowUp: React.FC<{ className?: string }> = ({ className }) => (
  <svg {...base} className={className ? `icon ${className}` : "icon"}>
    <path d="M6 10.5v-9M2.5 5 6 1.5 9.5 5" />
  </svg>
);
