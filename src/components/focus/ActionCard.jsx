import React from "react";
import { CalendarDays, Check, Clock3, Sparkles, Loader2 } from "lucide-react";
import Tag from "@/components/Tag";
import { categoryLabel, formatDeadline, formatEstimate } from "@/lib/constants";

export default function ActionCard({
  task,
  index,
  projectName,
  busy,
  onDone,
  onPostpone,
  onBreakdown,
}) {
  const deadline = formatDeadline(task.deadline);
  const estimate = formatEstimate(task.estimated_minutes);

  return (
    <article
      className="animate-soft-in rounded-[1.6rem] border border-border bg-card p-5 shadow-soft transition-shadow duration-500 hover:shadow-lift sm:p-6"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft font-heading text-[0.72rem] text-primary">
          {index + 1}
        </span>
        <Tag dot={task.category}>{categoryLabel(task.category)}</Tag>
        {task.item_type === "reminder" ? <Tag>Recordatorio</Tag> : null}
        {estimate ? (
          <Tag tone="mist">
            <Clock3 className="h-3 w-3" strokeWidth={1.8} />
            {estimate}
          </Tag>
        ) : null}
        {deadline ? (
          <Tag tone={deadline.overdue ? "warn" : "mist"}>
            <CalendarDays className="h-3 w-3" strokeWidth={1.8} />
            {deadline.label}
          </Tag>
        ) : null}
      </div>

      <h3 className="mt-4 font-heading text-[1.3rem] font-medium leading-snug tracking-title text-foreground">
        {task.title}
      </h3>
      {projectName ? (
        <p className="mt-1.5 text-sm text-muted-foreground">Parte de {projectName}</p>
      ) : null}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onDone}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90 disabled:opacity-50 sm:min-w-[9rem]"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" strokeWidth={2} />
          )}
          Listo
        </button>
        <button
          type="button"
          onClick={onPostpone}
          disabled={busy}
          className="rounded-2xl border border-border bg-background px-5 py-3.5 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground disabled:opacity-50"
        >
          Ahora no
        </button>
        <button
          type="button"
          onClick={onBreakdown}
          disabled={busy}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3.5 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-primary disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.7} />
          Dividir en pasos
        </button>
      </div>
    </article>
  );
}