import React, { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { GOOGLE_CALENDAR_CONNECTOR_ID, todayRange } from "@/lib/calendar";
import ScreenHeader from "@/components/ScreenHeader";
import Spinner from "@/components/Feedback";
import ConnectCard from "@/components/calendar/ConnectCard";
import LoginPrompt from "@/components/calendar/LoginPrompt";
import CalendarEventRow from "@/components/calendar/CalendarEventRow";

export default function Calendar() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const pollRef = useRef(null);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await base44.functions.invoke("getCalendarEvents", todayRange());
      const data = res?.data || {};
      setConnected(Boolean(data.connected));
      setEvents(data.events || []);
      setError(data.error === "calendar_error" ? data.message : "");
      setCheckedAt(new Date());
    } catch (err) {
      setConnected(false);
      setEvents([]);
      setError("No pudimos comunicarnos con Google Calendar. Intenta de nuevo en un momento.");
    }
  }, []);

  useEffect(() => {
    (async () => {
      const signedIn = await base44.auth.isAuthenticated();
      setAuthed(signedIn);
      if (signedIn) await fetchEvents();
      setLoading(false);
    })();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchEvents]);

  const handleConnect = async () => {
    setBusy(true);
    setError("");
    try {
      const url = await base44.connectors.connectAppUser(GOOGLE_CALENDAR_CONNECTOR_ID);
      const popup = window.open(url, "_blank", "width=520,height=680");
      if (!popup) {
        window.location.href = url;
        return;
      }
      pollRef.current = setInterval(async () => {
        if (!popup.closed) return;
        clearInterval(pollRef.current);
        pollRef.current = null;
        await fetchEvents();
        setBusy(false);
      }, 600);
    } catch (err) {
      setBusy(false);
      setError("No pudimos abrir la conexión con Google. Intenta de nuevo.");
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    try {
      await base44.connectors.disconnectAppUser(GOOGLE_CALENDAR_CONNECTOR_ID);
      setConnected(false);
      setEvents([]);
      setError("");
    } catch (err) {
      setError("No pudimos desconectar tu cuenta. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <ScreenHeader
        eyebrow="Calendario"
        title="Mi calendario"
        subtitle="Los eventos de hoy, tal como están en tu Google Calendar."
      />

      {loading ? (
        <Spinner label="Revisando tu calendario…" />
      ) : !authed ? (
        <LoginPrompt />
      ) : !connected ? (
        <ConnectCard busy={busy} message={error} onConnect={handleConnect} />
      ) : (
        <div className="animate-soft-in">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs text-accent-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Conectado a Google Calendar
            </span>
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={busy}
              className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline disabled:opacity-60"
            >
              Desconectar
            </button>
          </div>

          {error ? (
            <p className="mb-5 rounded-2xl bg-warn px-4 py-3 text-sm leading-relaxed text-warn">
              {error}
            </p>
          ) : null}

          {events.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card-veil px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">
              No hay eventos para hoy.
            </p>
          ) : (
            <div className="space-y-2.5">
              {events.map((event) => (
                <CalendarEventRow key={event.id} event={event} />
              ))}
            </div>
          )}

          {checkedAt ? (
            <p className="mt-6 text-center text-xs text-muted-foreground">
              Leído a las{" "}
              {checkedAt.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}