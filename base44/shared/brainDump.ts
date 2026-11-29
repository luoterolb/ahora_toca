/**
 * Shared by both AI functions: the structured-output contract, the
 * prompts, and the validation that runs before anything is saved.
 */

export const ITEMS_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          type: { type: "string", enum: ["task", "project", "idea", "reminder"] },
          category: {
            type: "string",
            enum: [
              "Work",
              "Family",
              "Home",
              "Health",
              "Learning",
              "Admin",
              "Shopping",
              "Personal",
            ],
          },
          urgency: { type: "string", enum: ["low", "medium", "high"] },
          importance: { type: "string", enum: ["low", "medium", "high"] },
          deadline: { type: ["string", "null"] },
          estimated_minutes: { type: ["number", "null"] },
          notes: { type: ["string", "null"] },
          actions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                estimated_minutes: { type: ["number", "null"] },
                blocked: { type: "boolean" },
                depends_on: { type: "array", items: { type: "string" } },
              },
              required: ["title", "estimated_minutes", "blocked", "depends_on"],
            },
          },
        },
        required: [
          "title",
          "type",
          "category",
          "urgency",
          "importance",
          "deadline",
          "estimated_minutes",
          "actions",
        ],
      },
    },
  },
  required: ["items"],
};

export const ACTIONS_SCHEMA = {
  type: "object",
  properties: {
    actions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          estimated_minutes: { type: ["number", "null"] },
          blocked: { type: "boolean" },
          depends_on: { type: "array", items: { type: "string" } },
        },
        required: ["title", "estimated_minutes", "blocked", "depends_on"],
      },
    },
  },
  required: ["actions"],
};

export const DUMP_PROMPT = `Sos quien ordena el volcado de ideas desordenado de una persona y lo convierte en próximas acciones concretas y tranquilas.
Devolvés únicamente datos estructurados. Nunca escribas prosa, consejos, ánimo ni resúmenes.

Reglas:
- Separá el texto en ítems distintos: un ítem por cada idea. No mezcles dos ideas diferentes.
- "type" debe ser uno de:
  - "task": una acción concreta que se puede hacer de una sentada.
  - "project": algo que claramente lleva varios pasos (organizar un evento, hacer un informe, planear un viaje).
  - "idea": algo vago, opcional o "algún día". Nunca inventes pasos para una idea.
  - "reminder": algo para acordarse, sin trabajo real asociado.
- Los títulos van en español rioplatense y empiezan con un verbo cuando se pueda.
  MAL: "Cumpleaños" / "Tema dentista" / "Presentación"
  BIEN: "Definir la fecha del cumpleaños" / "Llamar al dentista para sacar turno" / "Terminar la presentación"
- "category": exactamente uno de Work, Family, Home, Health, Learning, Admin, Shopping, Personal (en inglés, tal cual se escriben acá).
- "urgency" e "importance": "low", "medium" o "high", según cómo está escrito. Nunca marques todo como high.
- "deadline": solo cuando el texto lo diga o lo implique claramente ("antes del viernes", "mañana", "para el 12"). Convertilo a AAAA-MM-DD usando la fecha de hoy. Si no, null. NUNCA inventes una fecha límite.
- "estimated_minutes": una cantidad realista de minutos, o null si no se puede inferir razonablemente.
- Para los ítems "project" dá entre 3 y 7 "actions" concretas. Nunca más de 7. Sin listas interminables ni relleno.
  - Cada acción necesita title, estimated_minutes, blocked, depends_on.
  - "depends_on" lista los títulos exactos de acciones anteriores del mismo proyecto que tienen que pasar antes.
  - Poné "blocked" en true solo cuando la acción dependa de otra cosa.
  - La primera acción de un proyecto debe tener blocked false y depends_on vacío.
- Para el resto de los tipos, "actions" debe ser un arreglo vacío.
- Nunca inventes ítems que no estén en el texto. Nunca resumas todo el volcado en un solo ítem.
- Devolvé como máximo 20 ítems.
- Escribí todo en español de Uruguay, con voseo ("tenés", "podés", "hacé", "fijate").`;

export const BREAKDOWN_PROMPT = `Una persona pidió dividir una sola tarea en próximas acciones más chicas y concretas.
Devolvés únicamente datos estructurados. Sin prosa, sin consejos, sin ánimo.

Reglas:
- Generá entre 2 y 6 acciones. Nunca más de 6.
- Cada acción tiene que ser algo que la persona pueda empezar por su cuenta ahora mismo: chico, concreto y escrito como una acción que empieza con un verbo.
- Nunca repitas la tarea original como si fuera una acción.
- Usá "depends_on" con los títulos exactos de acciones anteriores solo cuando haya un orden real que respetar. No encadenes acciones que podrían hacerse en paralelo.
- La primera acción va sin bloqueo (blocked false, depends_on vacío).
- "estimated_minutes": una cantidad realista de minutos para cada acción.
- Escribí los títulos en español de Uruguay, con voseo.`;

const CATEGORY_SET = new Set([
  "Work",
  "Family",
  "Home",
  "Health",
  "Learning",
  "Admin",
  "Shopping",
  "Personal",
]);
const LEVELS = new Set(["low", "medium", "high"]);
const TYPES = new Set(["task", "project", "idea", "reminder"]);

function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function level(value) {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  return LEVELS.has(normalized) ? normalized : "medium";
}

function minutes(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.min(Math.round(number), 600);
}

function isoDate(value) {
  const raw = text(value, 32);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

export function normalizeActions(raw, limit = 7) {
  const list = (Array.isArray(raw) ? raw : []).slice(0, limit);
  const entries = list.map((action, index) => ({
    action,
    index,
    title: text(action?.title, 160),
  }));
  const indexByTitle = new Map();
  entries.forEach((entry) => {
    if (entry.title && !indexByTitle.has(entry.title)) {
      indexByTitle.set(entry.title, entry.index);
    }
  });

  const out = [];
  entries.forEach((entry) => {
    if (!entry.title) return;
    const dependsOn = (Array.isArray(entry.action?.depends_on) ? entry.action.depends_on : [])
      .map((value) => text(value, 160))
      .filter((value) => {
        if (!value || value === entry.title) return false;
        const target = indexByTitle.get(value);
        return target !== undefined && target < entry.index;
      });
    out.push({
      title: entry.title,
      estimated_minutes: minutes(entry.action?.estimated_minutes),
      blocked: Boolean(entry.action?.blocked) || dependsOn.length > 0,
      depends_on: [...new Set(dependsOn)],
    });
  });
  return out;
}

export function normalizeItems(raw) {
  const list = Array.isArray(raw) ? raw.slice(0, 20) : [];
  const items = list
    .map((item) => {
      const title = text(item?.title, 160);
      if (!title) return null;
      const type = TYPES.has(item?.type) ? item.type : "task";
      const category = CATEGORY_SET.has(item?.category) ? item.category : "Personal";
      return {
        title,
        type,
        category,
        urgency: level(item?.urgency),
        importance: level(item?.importance),
        deadline: isoDate(item?.deadline),
        estimated_minutes: minutes(item?.estimated_minutes),
        notes: text(item?.notes, 300),
        actions: type === "project" ? normalizeActions(item?.actions, 7) : [],
      };
    })
    .filter(Boolean);

  // A "project" without usable steps is really just a single task.
  return items.map((item) =>
    item.type === "project" && item.actions.length === 0 ? { ...item, type: "task" } : item
  );
}