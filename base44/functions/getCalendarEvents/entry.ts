import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

// App user connector: each user connects their own Google account.
const CONNECTOR_ID = "6ae7eef9019a8e5e0d57efcc";
const READONLY_EVENTS_URL = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

function toIso(value, fallback) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ connected: false, error: "unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
    const timeMin = toIso(body.timeMin, startOfDay.toISOString());
    const timeMax = toIso(body.timeMax, endOfDay.toISOString());

    let accessToken = null;
    try {
      const connection = await base44.asServiceRole.connectors.getCurrentAppUserConnection(CONNECTOR_ID);
      accessToken = connection?.accessToken || null;
    } catch (err) {
      accessToken = null;
    }
    if (!accessToken) return Response.json({ connected: false });

    const params = new URLSearchParams({
      timeMin,
      timeMax,
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "50",
    });

    let res;
    try {
      res = await fetch(`${READONLY_EVENTS_URL}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(15000),
      });
    } catch (err) {
      return Response.json({
        connected: true,
        error: "calendar_error",
        message: "No pudimos comunicarnos con Google Calendar. Intenta de nuevo en un momento.",
      });
    }

    if (!res.ok) {
      const reconnect = res.status === 401 || res.status === 403;
      return Response.json({
        connected: true,
        error: "calendar_error",
        message: reconnect
          ? "Google rechazó el acceso. Vuelve a conectar tu cuenta."
          : "No pudimos leer tu calendario en este momento.",
      });
    }

    const data = await res.json();
    const events = (data.items || [])
      .map((event) => ({
        id: event.id,
        title: event.summary || "Sin título",
        allDay: Boolean(event.start?.date),
        start: event.start?.dateTime || event.start?.date || null,
        end: event.end?.dateTime || event.end?.date || null,
      }))
      .sort((a, b) => String(a.start || "").localeCompare(String(b.start || "")));

    return Response.json({
      connected: true,
      events,
      timeZone: data.timeZone || null,
    });
  } catch (error) {
    return Response.json({
      connected: false,
      error: "calendar_error",
      message: "No pudimos leer tu calendario en este momento.",
    });
  }
}