import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { persistBreakdown } from "@/lib/persistItems";
import AgentPanel from "@/components/agents/AgentPanel";
import PersonMessage from "@/components/agents/PersonMessage";
import ApprovalBar from "@/components/agents/ApprovalBar";
import { ActionCard } from "@/components/agents/ProposalCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PasoAgent() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [tasksError, setTasksError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [sentTask, setSentTask] = useState(null);
  const [actions, setActions] = useState([]);
  const [created, setCreated] = useState(null);
  const [error, setError] = useState("");
  // idle → sending → waiting → saving → saved | send-error | save-error
  const [phase, setPhase] = useState("idle");

  const busy = phase === "sending" || phase === "saving";
  const savingRef = useRef(false);

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    setLoadingTasks(true);
    setTasksError("");
    base44.entities.Task.filter(
      { created_by_id: user.id, status: "todo", item_type: "task" },
      { limit: 50, sort: "-created_date" }
    )
      .then((response) => {
        if (active) setTasks(response.items || []);
      })
      .catch(() => {
        if (active) setTasksError("No pudimos cargar tus tareas pendientes.");
      })
      .finally(() => {
        if (active) setLoadingTasks(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const chosen = tasks.find((task) => task.id === selectedId) || null;

  const send = async () => {
    const title = chosen ? chosen.title : newTitle.trim();
    if (!title || busy) return;
    const task = chosen
      ? {
          title: chosen.title,
          category: chosen.category,
          estimated_minutes: chosen.estimated_minutes,
          project_id: chosen.project_id,
          urgency: chosen.urgency,
          importance: chosen.importance,
        }
      : { title, category: "Personal" };

    savingRef.current = false;
    setPhase("sending");
    setError("");
    setActions([]);
    setCreated(null);
    setSentTask(task);
    try {
      const response = await base44.functions.invoke("breakDownTask", { task });
      const next = response?.data?.actions;
      if (!Array.isArray(next) || !next.length) {
        setError("Paso no pudo dividir esa tarea. Probá con un título más concreto.");
        setPhase("send-error");
        return;
      }
      setActions(next);
      setNewTitle("");
      setPhase("waiting");
    } catch (e) {
      setError(e?.message || "No pudimos hablar con Paso. Probá de nuevo.");
      setPhase("send-error");
    }
  };

  const approve = async () => {
    if (phase !== "waiting" || !sentTask || savingRef.current) return;
    savingRef.current = true;
    setPhase("saving");
    try {
      const result = await persistBreakdown(actions, sentTask, false);
      setCreated(result || []);
      setPhase("saved");
    } catch (e) {
      setError(
        "No pudimos confirmar el guardado. Revisá Todo antes de volver a aprobar."
      );
      setPhase("save-error");
    }
  };

  const discard = () => {
    if (phase === "saving") return;
    savingRef.current = false;
    setActions([]);
    setSentTask(null);
    setCreated(null);
    setError("");
    setPhase("idle");
  };

  return (
    <AgentPanel
      name="Paso · Desbloqueador"
      role="Recibe una tarea y te la devuelve en pasos chicos, para que puedas arrancar hoy."
      personality="Práctico y concreto. Nada de teoría: el primer paso siempre es chico."
    >
      <label
        htmlFor="paso-task"
        className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        Elegí una tarea tuya pendiente
      </label>
      <select
        id="paso-task"
        value={selectedId}
        disabled={busy || loadingTasks}
        onChange={(event) => {
          setSelectedId(event.target.value);
          if (event.target.value) setNewTitle("");
        }}
        className="mt-2 h-9 w-full rounded-2xl border border-input bg-background px-3 text-sm text-foreground disabled:opacity-50"
      >
        <option value="">
          {loadingTasks
            ? "Cargando tus tareas…"
            : tasks.length
              ? "Ninguna, quiero escribir una nueva"
              : "No tenés tareas pendientes: escribí una nueva"}
        </option>
        {tasks.map((task) => (
          <option key={task.id} value={task.id}>
            {task.title}
          </option>
        ))}
      </select>

      <label
        htmlFor="paso-new"
        className="mt-3 block text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        O escribí el título de una nueva
      </label>
      <Input
        id="paso-new"
        value={newTitle}
        disabled={busy || Boolean(selectedId)}
        onChange={(event) => setNewTitle(event.target.value)}
        placeholder="Por ejemplo: ordenar el placard"
        className="mt-2 rounded-2xl border-border bg-background text-[0.95rem]"
      />

      {tasksError ? (
        <p className="mt-2 text-xs text-muted-foreground">{tasksError}</p>
      ) : null}

      <div className="mt-3 flex items-center gap-3">
        <Button
          className="rounded-2xl"
          onClick={send}
          disabled={busy || (!chosen && !newTitle.trim())}
        >
          {phase === "sending" ? "Paso está pensando…" : "Enviar a Paso"}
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

      {sentTask && actions.length ? (
        <div className="mt-5 space-y-3">
          <PersonMessage>{sentTask.title}</PersonMessage>
          <div className="space-y-2.5">
            {actions.map((action, index) => (
              <ActionCard key={`${action.title}-${index}`} action={action} index={index} />
            ))}
          </div>

          {phase === "waiting" || phase === "saving" ? (
            <ApprovalBar
              state={phase === "saving" ? "saving" : "waiting"}
              onApprove={approve}
              onDiscard={discard}
            />
          ) : null}

          {phase === "saved" && created ? (
            <div className="rounded-2xl border border-border bg-background px-4 py-4">
              <p className="text-sm leading-relaxed text-foreground">
                Listo. Guardamos {created.length}{" "}
                {created.length === 1 ? "paso" : "pasos"} para «{sentTask.title}». La tarea
                original quedó como estaba.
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