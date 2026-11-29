import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { DUMP_PROMPT, ITEMS_SCHEMA, normalizeItems } from "../../shared/brainDump.ts";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const raw = typeof body?.text === "string" ? body.text : "";
    const text = raw.trim().slice(0, 4000);
    if (!text) return Response.json({ error: "No hay nada para organizar" }, { status: 400 });

    const today = new Date().toISOString().slice(0, 10);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `${DUMP_PROMPT}\n\nLa fecha de hoy es ${today}.\n\nVolcado de la persona:\n"""\n${text}\n"""`,
      response_json_schema: ITEMS_SCHEMA,
    });

    const items = normalizeItems(result?.items);
    if (!items.length) {
      return Response.json({ error: "No pudimos encontrar nada para organizar" }, { status: 422 });
    }

    return Response.json({ items });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}