import { base44 } from "@/api/base44Client";

/**
 * Keeps every query scoped to the signed-in person, so nobody ever
 * loads someone else's thoughts. Falls back to no scope when the app
 * is used without a session.
 */
export async function getScope() {
  try {
    const me = await base44.auth.me();
    return me?.id ? { created_by_id: me.id } : {};
  } catch {
    return {};
  }
}

export async function getCurrentUser() {
  try {
    return await base44.auth.me();
  } catch {
    return null;
  }
}