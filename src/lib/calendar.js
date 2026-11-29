// Google Calendar is connected per app user through the workspace connector.
export const GOOGLE_CALENDAR_CONNECTOR_ID = "6ae7eef9019a8e5e0d57efcc";

// The day the person is living in, not the server's.
export function todayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { timeMin: start.toISOString(), timeMax: end.toISOString() };
}

export function formatEventTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
}