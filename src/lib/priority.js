/**
 * Deterministic priority engine.
 * No AI is ever used here: the top three actions are computed from
 * plain stored fields every time the screen loads or a task changes.
 */

const IMPORTANCE = { high: 30, medium: 18, low: 8 };
const URGENCY = { high: 24, medium: 14, low: 5 };
const DAY_MS = 86400000;

export function isActionable(task, now = Date.now()) {
  if (!task || task.status !== "todo" || task.blocked) return false;
  if (task.postponed_until && new Date(task.postponed_until).getTime() > now) return false;
  if (task.postponed && !task.postponed_until) return false;
  return true;
}

function deadlineBonus(deadline, now) {
  if (!deadline) return 0;
  const due = new Date(`${String(deadline).slice(0, 10)}T23:59:59`).getTime();
  if (Number.isNaN(due)) return 0;
  const days = Math.ceil((due - now) / DAY_MS);
  if (days <= 0) return 45;
  if (days === 1) return 36;
  if (days <= 3) return 28;
  if (days <= 7) return 20;
  if (days <= 14) return 12;
  return 6;
}

export function scoreTask(task, { isProjectNext = false, now = Date.now() } = {}) {
  let score = (IMPORTANCE[task.importance] ?? 15) + (URGENCY[task.urgency] ?? 10);
  score += deadlineBonus(task.deadline, now);
  const minutes = task.estimated_minutes;
  if (minutes && minutes <= 15) score += 12;
  else if (minutes && minutes <= 30) score += 8;
  else if (minutes && minutes <= 60) score += 4;
  if (isProjectNext) score += 10;
  return score;
}

/** The first still-open step of each active project. */
export function projectNextTaskIds(tasks, projects) {
  const ids = new Set();
  const active = new Set((projects || []).map((p) => p.id));
  const grouped = new Map();
  (tasks || []).forEach((task) => {
    if (!task.project_id || !active.has(task.project_id)) return;
    if (!grouped.has(task.project_id)) grouped.set(task.project_id, []);
    grouped.get(task.project_id).push(task);
  });
  grouped.forEach((list) => {
    const next = list
      .filter((task) => isActionable(task))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0];
    if (next) ids.add(next.id);
  });
  return ids;
}

export function selectNextActions(tasks, projects = [], limit = 3, now = Date.now()) {
  const all = tasks || [];
  let candidates = all.filter((task) => isActionable(task, now));
  if (!candidates.length) {
    // Everything is postponed or blocked — better to show something than nothing.
    candidates = all.filter((task) => task.status === "todo");
  }

  const nextIds = projectNextTaskIds(all, projects);
  const scored = candidates
    .map((task) => ({
      task,
      score: scoreTask(task, { isProjectNext: nextIds.has(task.id), now }),
    }))
    .sort((a, b) => b.score - a.score);

  const picked = [];
  const usedProjects = new Set();

  // First pass: spread across different projects.
  for (const entry of scored) {
    if (picked.length >= limit) break;
    const projectId = entry.task.project_id;
    if (projectId && usedProjects.has(projectId)) continue;
    picked.push(entry);
    if (projectId) usedProjects.add(projectId);
  }

  // Second pass: fill any remaining slots.
  if (picked.length < limit) {
    const taken = new Set(picked.map((entry) => entry.task.id));
    for (const entry of scored) {
      if (picked.length >= limit) break;
      if (taken.has(entry.task.id)) continue;
      picked.push(entry);
      taken.add(entry.task.id);
    }
  }

  return picked.map((entry) => entry.task);
}

export function projectStats(project, tasks) {
  const own = (tasks || []).filter((task) => task.project_id === project.id);
  const done = own.filter((task) => task.status === "done");
  const open = own.filter((task) => task.status === "todo");
  const actionable = open.filter((task) => isActionable(task));
  const blocked = open.filter((task) => !isActionable(task));
  const next = actionable
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0] || null;
  return {
    total: own.length,
    done,
    open,
    actionable,
    blocked,
    next,
    remaining: open.length,
    progress: own.length ? Math.round((done.length / own.length) * 100) : 0,
  };
}