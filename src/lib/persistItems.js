import { base44 } from "@/api/base44Client";

function clean(payload) {
  const out = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") out[key] = value;
  });
  return out;
}

/**
 * Turns a list of steps into real tasks and links their dependencies.
 * Used for project steps and for "Break this down".
 */
async function createSteps(actions, context) {
  const list = (actions || []).filter((a) => a && a.title).slice(0, 7);
  if (!list.length) return [];

  const specs = list.map((action, index) => ({
    title: String(action.title).trim(),
    estimated_minutes: action.estimated_minutes ?? null,
    dependsOn: Array.isArray(action.depends_on) ? action.depends_on : [],
    blocked: Boolean(action.blocked) || (action.depends_on || []).length > 0,
    sort_order: index,
  }));

  const created = await base44.entities.Task.bulkCreate(
    specs.map((spec) =>
      clean({
        title: spec.title,
        description: context.parent ? `Part of ${context.parent}` : "",
        category: context.category || "Personal",
        project_id: context.project_id || null,
        item_type: "task",
        status: "todo",
        urgency: context.urgency || "medium",
        importance: context.importance || "medium",
        estimated_minutes: spec.estimated_minutes,
        blocked: spec.blocked,
        sort_order: spec.sort_order,
        is_demo: context.is_demo,
      })
    )
  );

  const idByTitle = new Map(created.map((task, index) => [specs[index].title, task.id]));
  const dependencies = [];
  specs.forEach((spec, index) => {
    spec.dependsOn.forEach((title) => {
      const dependsOnId = idByTitle.get(String(title).trim());
      const taskId = created[index]?.id;
      if (dependsOnId && taskId && dependsOnId !== taskId) {
        dependencies.push({
          task_id: taskId,
          depends_on_task_id: dependsOnId,
          is_demo: context.is_demo,
        });
      }
    });
  });
  if (dependencies.length) {
    await base44.entities.TaskDependency.bulkCreate(dependencies);
  }
  return created;
}

export async function persistBreakdown(actions, task, isDemo = false) {
  return createSteps(actions, {
    project_id: task.project_id,
    category: task.category,
    urgency: task.urgency,
    importance: task.importance,
    parent: task.title,
    is_demo: isDemo,
  });
}

/**
 * Saves the structured result of one brain dump.
 * Plain application logic — no AI involved at this point.
 */
export async function persistItems(items, { isDemo = false } = {}) {
  const list = Array.isArray(items) ? items : [];
  const projectItems = list.filter((item) => item.type === "project" && item.title);
  const ideaItems = list.filter((item) => item.type === "idea" && item.title);
  const standalone = list.filter(
    (item) => item.title && item.type !== "project" && item.type !== "idea"
  );

  let projects = [];
  if (projectItems.length) {
    projects = await base44.entities.Project.bulkCreate(
      projectItems.map((item) =>
        clean({
          title: String(item.title).trim(),
          description: item.notes || "",
          category: item.category || "Personal",
          status: "active",
          priority: item.importance || "medium",
          is_demo: isDemo,
        })
      )
    );
  }
  const projectByTitle = new Map(
    projects.map((project, index) => [String(projectItems[index].title).trim(), project])
  );

  if (standalone.length) {
    await base44.entities.Task.bulkCreate(
      standalone.map((item) =>
        clean({
          title: String(item.title).trim(),
          category: item.category || "Personal",
          item_type: item.type === "reminder" ? "reminder" : "task",
          status: "todo",
          urgency: item.urgency || "medium",
          importance: item.importance || "medium",
          deadline: item.deadline ? String(item.deadline).slice(0, 10) : null,
          estimated_minutes: item.estimated_minutes ?? null,
          blocked: false,
          sort_order: 0,
          is_demo: isDemo,
        })
      )
    );
  }

  for (const item of projectItems) {
    await createSteps(item.actions || [], {
      project_id: projectByTitle.get(String(item.title).trim())?.id,
      category: item.category,
      urgency: item.urgency,
      importance: item.importance,
      parent: item.title,
      is_demo: isDemo,
    });
  }

  if (ideaItems.length) {
    await base44.entities.Idea.bulkCreate(
      ideaItems.map((item) =>
        clean({
          title: String(item.title).trim(),
          category: item.category || "Personal",
          notes: item.notes || "",
          status: "open",
          is_demo: isDemo,
        })
      )
    );
  }

  return {
    projects: projectItems.length,
    tasks: standalone.length,
    ideas: ideaItems.length,
    total: list.length,
  };
}