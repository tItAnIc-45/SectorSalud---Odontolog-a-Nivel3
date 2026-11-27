import React from "react";

// Etiqueta de sección numerada: "02 / NOSOTROS".
export default function Tag({ n, children }) {
  return (
    <div className="tag"><b>{String(n).padStart(2, "0")}</b><i /> <span>{children}</span></div>
  );
}
