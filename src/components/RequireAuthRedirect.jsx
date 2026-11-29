import React from "react";
import { Navigate, useLocation } from "react-router-dom";

// Sends a visitor to the login page and remembers where they were going,
// so /calendar comes back to /calendar after signing in.
export default function RequireAuthRedirect() {
  const location = useLocation();
  const target = location.pathname + location.search;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(target)}`} replace />;
}