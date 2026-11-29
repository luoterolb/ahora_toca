import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getScope } from "@/lib/scope";
import { selectNextActions } from "@/lib/priority";
import { unblockReadyTasks } from "@/lib/unblock";
import { persistBreakdown } from "@/lib/persistItems";
import ScreenHeader from "@/components/ScreenHeader";
import Spinner, { EmptyNote } from "@/components/Feedback";
import ActionCard from "@/components/focus/ActionCard";

export default function Focus() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [flash, setFlash] = useState("");

  const load = useCallback(async () => {
    const scope = await getScope();
    const [taskRes, projectRes] = await Promise.all([
      base44.entities.Task.filter({ ...scope, status: "todo" }, { limit: 200 }),
      base44.entities.Project.filter({ ...scope, status: "active" }, { limit: 100 }),
    ]);
    setTasks(taskRes.items || []);
    setProjects(projectRes.items || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const top = selectNextActions(tasks, projects, 3);
  const projectName = (id) => projects.find((project) => project.id === id)?.title;

  const handleDone = async (task) => {
    setBusyId(task.id);
    await base44.entities.Task.update(task.id, {
      status: "done",
      completed_at: new Date().toISOString(),
      postponed: false,
    });
    const scope = await getScope();
    const unlocked = await unblockReadyTasks(scope);
    await load();
    setBusyId(null);
    setFlash(
      unlocked
        ? `“${task.title}” quedó lista — ${unlocked === 1 ? "hay 1 paso" : `hay ${unlocked} pasos`} que ya podés hacer.`
        : `“${task.title}” quedó lista.`
    );
  };

  const handlePostpone = async (task) => {
    setBusyId(task.id);
    const until = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    await base44.entities.Task.update(task.id, { postponed: true, postponed_until: until });
    await load();
    setBusyId(null);
    setFlash("Quedó para después. Vuelve solo, no tenés que acordarte.");
  };

  const handleBreakdown = async (task) => {
    setBusyId(task.id);
    setFlash("");
    try {
      const response = await base44.functions.invoke("breakDownTask", {
        task: {
          title: task.title,
          category: task.category,
          estimated_minutes: task.estimated_minutes,
        },
      });
      const actions = response?.data?.actions || [];
      if (!actions.length) throw new Error("no steps");

      const created = await persistBreakdown(actions, task, Boolean(task.is_demo));
      await base44.entities.Task.update(task.id, { status: "archived" });
      const scope = await getScope();
      await unblockReadyTasks(scope);
      await load();
      setFlash(`La separamos en ${created.length} pasos más chicos.`);
    } catch (err) {
      setFlash("No pudimos dividirla justo ahora. Probá de nuevo en un momento.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <ScreenHeader
        eyebrow="Foco"
        title="Tus próximas 3 acciones"
        subtitle="Elijamos lo que importa ahora. Estas son las tres cosas que más sentido tienen hoy."
      />

      {flash ? (
        <p className="mb-6 animate-soft-in rounded-2xl border border-border bg-card-veil px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          {flash}
        </p>
      ) : null}

      {loading ? (
        <Spinner label="Juntando lo que está listo…" />
      ) : top.length === 0 ? (
        <EmptyNote
          title={tasks.length ? "Por ahora no hay nada listo" : "Nada te está esperando"}
          body={
            tasks.length
              ? "Todo lo que tenés está esperando otro paso o quedó para después. Está bien."
              : "Anotá lo que te está dando vueltas y te vuelve como unos pocos pasos claros."
          }
        >
          <Link
            to="/inbox"
            className="rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90"
          >
            Volcar lo que tengo en la cabeza
          </Link>
        </EmptyNote>
      ) : (
        <div className="space-y-4">
          {top.map((task, index) => (
            <ActionCard
              key={task.id}
              task={task}
              index={index}
              projectName={projectName(task.project_id)}
              busy={busyId === task.id}
              onDone={() => handleDone(task)}
              onPostpone={() => handlePostpone(task)}
              onBreakdown={() => handleBreakdown(task)}
            />
          ))}
        </div>
      )}

      {!loading && top.length > 0 ? (
        <p className="mx-auto mt-10 max-w-md text-center text-sm leading-relaxed text-muted-foreground">
          El resto ya está ordenado. No necesitás pensar en eso ahora.
        </p>
      ) : null}
    </div>
  );
}