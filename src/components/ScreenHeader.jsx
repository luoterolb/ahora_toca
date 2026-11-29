import React from "react";

export default function ScreenHeader({ eyebrow, title, subtitle, children }) {
  return (
    <header className="mb-8 animate-soft-in">
      {eyebrow ? (
        <p className="mb-2 text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-heading text-[1.85rem] font-medium leading-[1.15] tracking-title text-foreground sm:text-[2.25rem]">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
          {subtitle}
        </p>
      ) : null}
      {children}
    </header>
  );
}