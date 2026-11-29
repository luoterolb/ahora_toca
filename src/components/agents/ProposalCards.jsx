import React from "react";
import Tag from "@/components/Tag";
import { categoryLabel, formatDeadline, formatEstimate } from "@/lib/constants";

export function ItemCard({ item, label }) {
  const due = formatDeadline(item.deadline);
  const estimate = formatEstimate(item.estimated_minutes);
  const steps = Array.isArray(item.actions) ? item.actions.length : 0;

  return (
    <article className="rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <Tag tone="soft">{label}</Tag>
        <Tag dot={item.category}>{categoryLabel(item.category)}</Tag>
      </div>
      <p className="mt-2 font-heading text-[1.05rem] leading-snug text-foreground">{item.title}</p>
      {item.notes ? (
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.notes}</p>
      ) : null}
      {estimate || due || steps ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {estimate ? <span>{estimate}</span> : null}
          {due ? <span className={due.overdue ? "text-warn" : ""}>{due.label}</span> : null}
          {steps ? (
            <span>
              {steps} {steps === 1 ? "paso" : "pasos"}
            </span>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function ActionCard({ action, index }) {
  const estimate = formatEstimate(action.estimated_minutes);

  return (
    <article className="rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-[0.7rem] font-medium text-primary">
          {index + 1}
        </span>
        <div className="min-w-0">
          <p className="text-[0.95rem] leading-snug text-foreground">{action.title}</p>
          {estimate || action.blocked ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {estimate ? <span>{estimate}</span> : null}
              {action.blocked ? <Tag tone="warn">Necesita el paso anterior</Tag> : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}