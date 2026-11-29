import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { persistItems } from "@/lib/persistItems";
import AgentPanel from "@/components/agents/AgentPanel";
import PersonMessage from "@/components/agents/PersonMessage";
import ApprovalBar from "@/components/agents/ApprovalBar";
import { ItemCard } from "@/components/agents/ProposalCards";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const TYPE_LABEL = {
  task: "Tarea",
  reminder: "Recordatorio",
  project: "Proyecto",
  idea: "Idea",
};

export default function LiaAgent() {
  const [draft, setDraft] = useState("");
  const [sentText, setSentText] = useState("");
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  // idle → sending → waiting → saving → saved | send-error | save-error
  const [phase, setPhase] = useState("idle");

  const busy = phase === "sending" || phase === "saving";
  const savingRef = useRef(false);

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    savingRef.current = false;
    setPhase("sending");
    setError("");
    setItems([]);
    setSummary(null);
    setSentText(text);
    try {
      const response = await base44.functions.invoke("processBrainDump", { text });
      const next = response?.data?.items;
      if (!Array.isArray(next) || !next.length) {
        setError("Lía no encontró pendientes en ese mensaje. Contámelo de otra forma.");
        setPhase("send-error");
        return;
      }
      setItems(next);
      setDraft("");
      setPhase("waiting");
    } catch (e) {
      setError(e?.message || "No pudimos hablar con Lía. Probá de nuevo.");
      setPhase("send-error");
    }
  };

  const approve = async () => {
    if (phase !== "waiting" || savingRef.current) return;
    savingRef.current = true;
    setPhase("saving");
    try {
      const result = await persistItems(items);
      setSummary(result);
      setPhase("saved");
    } catch (e) {
      setError(
        "No pudimos confirmar el guardado. Revisá Todo y Proyectos antes de volver a aprobar."
      );
      setPhase("save-error");
    }
  };

  const discard = () => {
    if (phase === "saving") return;
    savingRef.current = false;
    setItems([]);
    setSummary(null);
    setSentText("");
    setError("");
    setPhase("idle");
  };

  return (
    <AgentPanel
      name="Lía · Organizadora"
      role="Recibe lo que tenés dando vueltas y te lo devuelve como tareas, proyectos, ideas o recordatorios."
      personality="Tranquila y clara. No te apura: primero ordena, después decidís vos."
    >
      <label
        htmlFor="lia-dump"
        className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        Contale qué tenés pendiente
      </label>
      <Textarea
        id="lia-dump"
        rows={4}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        disabled={busy}
        placeholder="Por ejemplo: tengo que llamar al banco, organizar el asado del domingo y averiguar por un curso."
        className="mt-2 resize-none rounded-2xl border-border bg-background text-[0.95rem] leading-relaxed"
      />
      <div className="mt-3 flex items-center gap-3">
        <Button
          className="rounded-2xl"
          onClick={send}
          disabled={busy || !draft.trim()}
        >
          {phase === "sending" ? "Lía está leyendo…" : "Enviar a Lía"}
        </Button>
        {phase === "sending" ? (
          <span className="h-2 w-2 rounded-full bg-primary animate-breathe" />
        ) : null}
      </div>

      {error ? (
        <p className="mt-3 rounded-2xl bg-warn px-4 py-2.5 text-sm leading-relaxed text-warn">
          {error}
        </p>
      ) : null}

      {sentText && items.length ? (
        <div className="mt-5 space-y-3">
          <PersonMessage>{sentText}</PersonMessage>
          <div className="space-y-2.5">
            {items.map((item, index) => (
              <ItemCard
                key={`${item.title}-${index}`}
                item={item}
                label={TYPE_LABEL[item.type] || "Tarea"}
              />
            ))}
          </div>

          {phase === "waiting" || phase === "saving" ? (
            <ApprovalBar
              state={phase === "saving" ? "saving" : "waiting"}
              onApprove={approve}
              onDiscard={discard}
            />
          ) : null}

          {phase === "saved" && summary ? (
            <div className="rounded-2xl border border-border bg-background px-4 py-4">
              <p className="text-sm leading-relaxed text-foreground">
                Listo. Guardamos {summary.tasks} {summary.tasks === 1 ? "tarea" : "tareas"},{" "}
                {summary.projects} {summary.projects === 1 ? "proyecto" : "proyectos"} y{" "}
                {summary.ideas} {summary.ideas === 1 ? "idea" : "ideas"}.
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <Link to="/everything" className="text-primary underline-offset-4 hover:underline">
                  Ver Todo
                </Link>
                <Link to="/projects" className="text-primary underline-offset-4 hover:underline">
                  Ver Proyectos
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </AgentPanel>
  );
}