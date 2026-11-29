import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { ACTIONS_SCHEMA, BREAKDOWN_PROMPT, normalizeActions } from "../../shared/brainDump.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const task = body?.task && typeof body.task === "object" ? body.task : {};
    const title = typeof task.title === "string" ? task.title.trim().slice(0, 200) : "";
    if (!title) return Response.json({ error: "Falta la tarea" }, { status: 400 });

    const category = typeof task.category === "string" ? task.category.slice(0, 40) : "Personal";
    const estimate = Number(task.estimated_minutes);
    const estimateLine = Number.isFinite(estimate) && estimate > 0
      ? `\nEstimación actual de toda la tarea: ${Math.round(estimate)} minutos.`
      : "";

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `${BREAKDOWN_PROMPT}\n\nTarea: "${title}"\nCategoría: ${category}${estimateLine}`,
      response_json_schema: ACTIONS_SCHEMA,
    });

    const actions = normalizeActions(result?.actions, 6);
    if (!actions.length) {
      return Response.json({ error: "No pudimos dividir esa tarea" }, { status: 422 });
    }

    return Response.json({ actions });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}