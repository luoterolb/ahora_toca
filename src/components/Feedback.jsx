import React from "react";

export default function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24">
      <span className="h-2.5 w-2.5 rounded-full bg-primary animate-breathe" />
      {label ? <p className="text-sm text-muted-foreground">{label}</p> : null}
    </div>
  );
}

export function EmptyNote({ title, body, children }) {
  return (
    <div className="animate-soft-in rounded-[1.6rem] border border-dashed border-border bg-card-veil px-6 py-12 text-center">
      <p className="font-heading text-[1.3rem] font-medium tracking-title text-foreground">
        {title}
      </p>
      {body ? (
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {body}
        </p>
      ) : null}
      {children ? <div className="mt-6 flex justify-center">{children}</div> : null}
    </div>
  );
}