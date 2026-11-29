import React from "react";

export default function PersonMessage({ children }) {
  return (
    <div className="ml-auto max-w-[92%] rounded-3xl rounded-br-lg bg-mist px-4 py-3 text-[0.9rem] leading-relaxed text-accent-foreground">
      <p className="mb-1 text-[0.62rem] uppercase tracking-[0.18em] opacity-70">Vos</p>
      <p className="whitespace-pre-wrap">{children}</p>
    </div>
  );
}