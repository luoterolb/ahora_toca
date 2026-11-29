import React from "react";
import { formatEventTime } from "@/lib/calendar";

export default function CalendarEventRow({ event }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-soft">
      <div className="w-[4.5rem] shrink-0 tabular-nums">
        {event.allDay ? (
          <span className="text-[0.7rem] uppercase tracking-[0.12em] text-muted-foreground">
            Todo el día
          </span>
        ) : (
          <>
            <span className="block text-sm font-medium text-foreground">
              {formatEventTime(event.start)}
            </span>
            <span className="block text-xs text-muted-foreground">
              {formatEventTime(event.end)}
            </span>
          </>
        )}
      </div>
      <p className="flex-1 text-sm leading-snug text-foreground">{event.title}</p>
    </div>
  );
}