export const CATEGORIES = [
  "Work",
  "Family",
  "Home",
  "Health",
  "Learning",
  "Admin",
  "Shopping",
  "Personal",
];

// Nombres visibles. Los valores guardados siguen en inglés para no romper nada.
export const CATEGORY_LABELS = {
  Work: "Trabajo",
  Family: "Familia",
  Home: "Casa",
  Health: "Salud",
  Learning: "Aprendizaje",
  Admin: "Trámites",
  Shopping: "Compras",
  Personal: "Personal",
};

export function categoryLabel(category) {
  if (!category) return CATEGORY_LABELS.Personal;
  return CATEGORY_LABELS[category] || category;
}

const CATEGORY_DOT = {
  Work: "bg-slate-500",
  Family: "bg-rose-300",
  Home: "bg-amber-400",
  Health: "bg-emerald-400",
  Learning: "bg-sky-400",
  Admin: "bg-stone-400",
  Shopping: "bg-violet-300",
  Personal: "bg-teal-400",
};

export function categoryDot(category) {
  return CATEGORY_DOT[category] || "bg-stone-400";
}

export function formatEstimate(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return null;
  const value = Number(minutes);
  if (value < 60) return `${value} min`;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

// DD/MM/AAAA
export function formatDate(value) {
  if (!value) return null;
  const raw = String(value).slice(0, 10);
  const date = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

export function formatDeadline(deadline) {
  if (!deadline) return null;
  const raw = String(deadline).slice(0, 10);
  const due = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const days = Math.round((dueDay.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: "Atrasada", overdue: true };
  if (days === 0) return { label: "Hoy", overdue: false };
  if (days === 1) return { label: "Mañana", overdue: false };
  if (days <= 6) return { label: `En ${days} días`, overdue: false };
  return { label: formatDate(raw), overdue: false };
}