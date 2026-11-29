import React from "react";

export default function AgentPanel({ name, role, personality, children }) {
  return (
    <section className="animate-soft-in rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <header>
        <h2 className="font-heading text-[1.2rem] font-medium tracking-title text-foreground">
          {name}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{role}</p>
        <p className="mt-1.5 text-xs italic text-muted-foreground">{personality}</p>
      </header>
      <div className="mt-5">{children}</div>
    </section>
  );
}