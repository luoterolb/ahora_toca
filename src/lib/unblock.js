import { base44 } from "@/api/base44Client";

/**
 * After a task is completed, any task whose dependencies are now all done
 * becomes actionable. Pure application logic — never an AI call.
 */
export async function unblockReadyTasks(scope = {}) {
  const [todoRes, doneRes, depRes] = await Promise.all([
    base44.entities.Task.filter(
      { ...scope, status: "todo" },
      { limit: 300, fields: ["id", "blocked"] }
    ),
    base44.entities.Task.filter({ ...scope, status: "done" }, { limit: 600, fields: ["id"] }),
    base44.entities.TaskDependency.filter({ ...scope }, { limit: 600 }),
  ]);

  const todo = todoRes.items || [];
  const doneIds = new Set((doneRes.items || []).map((task) => task.id));
  const dependencies = depRes.items || [];

  const byTask = new Map();
  dependencies.forEach((dep) => {
    if (!byTask.has(dep.task_id)) byTask.set(dep.task_id, []);
    byTask.get(dep.task_id).push(dep);
  });

  const updates = [];
  byTask.forEach((list, taskId) => {
    const task = todo.find((item) => item.id === taskId);
    if (!task || !task.blocked) return;
    if (list.every((dep) => doneIds.has(dep.depends_on_task_id))) {
      updates.push({ id: taskId, blocked: false });
    }
  });

  if (updates.length) {
    await base44.entities.Task.bulkUpdate(updates);
  }
  return updates.length;
}