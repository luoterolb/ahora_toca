import React from "react";
import { CalendarDays, Loader2 } from "lucide-react";

export default function ConnectCard({ busy, message, onConnect }) {
  return (
    <div className="animate-soft-in rounded-3xl border border-border bg-card px-6 py-9 text-center shadow-soft">
      <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-soft">
        <CalendarDays className="h-5 w-5 text-primary" strokeWidth={1.6} />
      </span>
      <h2 className="font-heading text-[1.15rem] text-foreground">Conecta tu Google Calendar</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Solo lectura. Vemos los eventos de hoy para ayudarte a elegir qué hacer: nunca creamos ni
        modificamos nada en tu calendario.
      </p>
      {message ? <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-warn">{message}</p> : null}
      <button
        type="button"
        onClick={onConnect}
        disabled={busy}
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Conectar mi cuenta
      </button>
    </div>
  );
}