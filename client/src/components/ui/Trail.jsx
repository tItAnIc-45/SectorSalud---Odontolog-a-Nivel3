import React from "react";

// Estela dibujada del vuelo del colibrí (decorativa).
export default function Trail({ className = "" }) {
  return (
    <svg className={`trail ${className}`} viewBox="0 0 400 500" fill="none" aria-hidden="true">
      <path d="M392 6 C 330 90, 390 170, 290 250 S 120 330, 90 400 S 40 470, 6 494" />
    </svg>
  );
}
