import React from "react";
import { Link } from "react-router-dom";
import Tag from "@/components/Tag";
import { categoryLabel, formatDeadline, formatEstimate } from "@/lib/constants";

export default function TaskRow({ task, blockedBy }) {
  const deadline = formatDeadline(task.deadline);
  const estimate = formatEstimate(task.estimated_minutes);
  const isDone = task.status === "done";

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3.5">
      <span
        className={`mt-[0.45rem] h-2 w-2 shrink-0 rounded-full ${
          isDone ? "bg-border" : blockedBy ? "bg-border" : "bg-primary"
        }`}
      />
      <div className="min-w-0 flex-1">
        <p
          className={`text-[0.95rem] leading-snug ${
            isDone ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {task.title}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tag dot={task.category}>{categoryLabel(task.category)}</Tag>
          {estimate ? <Tag>{estimate}</Tag> : null}
          {deadline && !isDone ? (
            <Tag tone={deadline.overdue ? "warn" : "neutral"}>{deadline.label}</Tag>
          ) : null}
          {blockedBy ? <Tag tone="soft">Esperando {blockedBy}</Tag> : null}
        </div>
      </div>
    </div>
  );
}

export function ItemLinkRow({ kind, item, projectName }) {
  if (kind === "project") {
    return (
      <Link
        to={`/projects/${item.id}`}
        className="block rounded-2xl border border-border bg-card px-4 py-3.5 transition-shadow duration-300 hover:shadow-lift"
      >
        <p className="text-[0.95rem] text-foreground">{item.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tag dot={item.category}>{categoryLabel(item.category)}</Tag>
          <Tag tone="soft">Proyecto</Tag>
        </div>
      </Link>
    );
  }

  if (kind === "idea") {
    return (
      <div className="rounded-2xl border border-border bg-card px-4 py-3.5">
        <p className="text-[0.95rem] text-foreground">{item.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tag dot={item.category}>{categoryLabel(item.category)}</Tag>
          <Tag tone="soft">Idea</Tag>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3.5">
      <span
        className={`mt-[0.45rem] h-2 w-2 shrink-0 rounded-full ${
          item.status === "done" ? "bg-border" : "bg-primary"
        }`}
      />
      <div className="min-w-0 flex-1">
        <p
          className={`text-[0.95rem] leading-snug ${
            item.status === "done" ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {item.title}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tag dot={item.category}>{categoryLabel(item.category)}</Tag>
          {item.item_type === "reminder" ? <Tag>Recordatorio</Tag> : null}
          {projectName ? <Tag tone="soft">{projectName}</Tag> : null}
          {item.blocked ? <Tag tone="soft">En espera</Tag> : null}
        </div>
      </div>
    </div>
  );
}