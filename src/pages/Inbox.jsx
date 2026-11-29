import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getScope } from "@/lib/scope";
import { DEMOS } from "@/lib/demoData";
import { persistItems } from "@/lib/persistItems";
import ScreenHeader from "@/components/ScreenHeader";

export default function Inbox() {
  const [draft, setDraft] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [lastDump, setLastDump] = useState(null);
  const [hasDemo, setHasDemo] = useState(false);
  const navigate = useNavigate();

  const loadHistory = async () => {
    const scope = await getScope();
    const [realRes, demoRes] = await Promise.all([
      base44.entities.BrainDump.filter({ ...scope }, { limit: 1, sort: "-created_date" }),
      base44.entities.BrainDump.filter({ ...scope, is_demo: true }, { limit: 1 }),
    ]);
    setLastDump(realRes.items?.[0] || null);
    setHasDemo((demoRes.items || []).length > 0);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const organize = async () => {
    const text = draft.trim();
    if (!text || processing) return;
    setError("");
    setProcessing(true);

    const dump = await base44.entities.BrainDump.create({
      original_text: text,
      processing_status: "processing",
    });

    try {
      const response = await base44.functions.invoke("processBrainDump", { text });
      const items = response?.data?.items || [];
      if (!items.length) throw new Error("nothing extracted");

      const summary = await persistItems(items);
      await base44.entities.BrainDump.update(dump.id, {
        processing_status: "done",
        item_count: summary.total,
      });
      navigate("/focus");
    } catch (err) {
      await base44.entities.BrainDump.update(dump.id, {
        processing_status: "error",
        error_message: "processing_failed",
      });
      setError(
        "No pudimos interpretarlo. Lo que escribiste quedó guardado, así que no se perdió nada: probá de nuevo o separalo en un par de líneas más cortas."
      );
      setProcessing(false);
    }
  };

  const loadDemo = async (demo) => {
    if (processing) return;
    setError("");
    setProcessing(true);
    try {
      const summary = await persistItems(demo.items, { isDemo: true });
      await base44.entities.BrainDump.create({
        original_text: demo.original_text,
        processing_status: "done",
        item_count: summary.total,
        is_demo: true,
      });
      navigate("/focus");
    } catch (err) {
      setError("No pudimos cargar la demo. Probá de nuevo.");
      setProcessing(false);
    }
  };

  const clearDemo = async () => {
    const scope = await getScope();
    await base44.entities.TaskDependency.deleteMany({ ...scope, is_demo: true });
    await base44.entities.Task.deleteMany({ ...scope, is_demo: true });
    await base44.entities.Project.deleteMany({ ...scope, is_demo: true });
    await base44.entities.Idea.deleteMany({ ...scope, is_demo: true });
    await base44.entities.BrainDump.deleteMany({ ...scope, is_demo: true });
    setHasDemo(false);
  };

  return (
    <div>
      <ScreenHeader
        eyebrow="Volcar ideas"
        title="¿Qué te está ocupando la cabeza?"
        subtitle="Escribilo como salga: varias cosas juntas, frases a medias, sin orden. Lo ordenamos y te lo devolvemos como unos pocos próximos pasos claros."
      />

      {processing ? (
        <div className="rounded-[1.6rem] border border-border bg-card px-6 py-16 text-center shadow-soft">
          <div className="flex justify-center">
            <span className="h-2.5 w-2.5 rounded-full bg-primary animate-breathe" />
          </div>
          <p className="mt-5 font-heading text-[1.15rem] text-foreground">Leyendo lo que escribiste…</p>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Este es el único momento en que usamos IA. Unos segundos y listo.
          </p>
        </div>
      ) : (
        <div className="animate-soft-in">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={7}
            placeholder="Tengo que terminar la presentación antes del viernes, sacar turno con el dentista, organizar el cumpleaños de Vale, comprarle un regalo a mi madre…"
            className="w-full resize-none rounded-[1.6rem] border border-border bg-card px-5 py-5 text-[1rem] leading-relaxed text-foreground shadow-soft outline-none transition-shadow duration-300 placeholder:text-muted-foreground focus:border-ring focus:shadow-lift"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Nada de esto es un diagnóstico. Es solo un lugar donde dejar las cosas.
            </p>
            <button
              type="button"
              onClick={organize}
              disabled={!draft.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.8} />
              Organizar esto
            </button>
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl bg-warn px-4 py-3 text-sm leading-relaxed text-warn">
              {error}
            </p>
          ) : null}
        </div>
      )}

      {lastDump && !processing ? (
        <section className="mt-12">
          <h2 className="font-heading text-[1.05rem] text-foreground">
            {lastDump.is_demo ? "El ejemplo que cargaste" : "La última vez que escribiste"}
          </h2>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {lastDump.is_demo ? "Ejemplo de demo · sin IA" : "Guardado tal como lo escribiste"}
          </p>
          <p className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-border bg-card-veil px-4 py-3.5 text-sm leading-relaxed text-muted-foreground">
            {lastDump.original_text}
          </p>
          <button
            type="button"
            onClick={() => setDraft(lastDump.original_text)}
            className="mt-3 inline-flex items-center gap-1.5 text-[0.8rem] text-muted-foreground transition-colors hover:text-foreground"
          >
            Usarlo como punto de partida
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </section>
      ) : null}

      {!processing ? (
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="font-heading text-[1.05rem] text-foreground">Probá una demo</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ejemplos ya preparados que se cargan al instante. Sin IA, así que no se gasta nada.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {DEMOS.map((demo) => (
              <button
                key={demo.key}
                type="button"
                onClick={() => loadDemo(demo)}
                className="rounded-2xl border border-border bg-card p-4 text-left transition-shadow duration-300 hover:shadow-lift"
              >
                <p className="font-heading text-[1rem] text-foreground">{demo.label}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-muted-foreground">
                  {demo.summary}
                </p>
              </button>
            ))}
          </div>
          {hasDemo ? (
            <button
              type="button"
              onClick={clearDemo}
              className="mt-4 inline-flex items-center gap-2 text-[0.8rem] text-muted-foreground transition-colors hover:text-foreground"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              Quitar los elementos de demo
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}