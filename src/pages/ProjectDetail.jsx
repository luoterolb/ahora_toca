import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getScope } from "@/lib/scope";
import { isActionable, projectStats } from "@/lib/priority";
import { categoryLabel } from "@/lib/constants";
import ScreenHeader from "@/components/ScreenHeader";
import Tag from "@/components/Tag";
import Spinner, { EmptyNote } from "@/components/Feedback";
import TaskRow from "@/components/TaskRow";

export default function ProjectDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [blockedBy, setBlockedBy] = useState({});

  useEffect(() => {
    (async () => {
      const scope = await getScope();
      let record = null;
      try {
        record = await base44.entities.Project.get(id);
      } catch (err) {
        record = null;
      }
      if (!record) {
        setMissing(true);
        setLoading(false);
        return;
      }

      const [taskRes, depRes] = await Promise.all([
        base44.entities.Task.filter(
          { ...scope, project_id: id },
          { limit: 200, sort: "sort_order" }
        ),
        base44.entities.TaskDependency.filter({ ...scope }, { limit: 400 }),
      ]);

      const own = taskRes.items || [];
      const titles = {};
      own.forEach((task) => {
        titles[task.id] = task.title;
      });

      const deps = depRes.items || [];
      const outsideIds = [
        ...new Set(
          deps
            .filter((dep) => titles[dep.task_id])
            .map((dep) => dep.depends_on_task_id)
            .filter((taskId) => !titles[taskId])
        ),
      ];
      if (outsideIds.length) {
        const extra = await base44.entities.Task.filter(
          { id: { $in: outsideIds } },
          { limit: 200, fields: ["id", "title"] }
        );
        (extra.items || []).forEach((task) => {
          titles[task.id] = task.title;
        });
      }

      const labels = {};
      deps.forEach((dep) => {
        if (!titles[dep.task_id]) return;
        if (!labels[dep.task_id]) labels[dep.task_id] = [];
        labels[dep.task_id].push(titles[dep.depends_on_task_id] || "otro paso");
      });

      setBlockedBy(labels);
      setTasks(own);
      setProject(record);
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <Spinner label="Abriendo el proyecto…" />;

  if (missing) {
    return (
      <EmptyNote title="Este proyecto no está acá" body="Puede que se haya eliminado.">
        <Link
          to="/projects"
          className="rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90"
        >
          Volver a proyectos
        </Link>
      </EmptyNote>
    );
  }

  const stats = projectStats(project, tasks);
  const openTasks = tasks.filter((task) => task.status === "todo");
  const actionable = openTasks.filter((task) => isActionable(task));
  const waiting = openTasks.filter((task) => !isActionable(task));
  const done = tasks.filter((task) => task.status === "done");

  return (
    <div>
      <Link
        to="/projects"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
        Todos los proyectos
      </Link>

      <ScreenHeader eyebrow="Proyecto" title={project.title}>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Tag dot={project.category}>{categoryLabel(project.category)}</Tag>
          <Tag>
            {stats.done.length} de {stats.total} listas
          </Tag>
          <Tag tone="soft">{stats.remaining} pendientes</Tag>
        </div>
        <div className="mt-5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-700"
            style={{ width: `${stats.progress}%` }}
          />
        </div>
      </ScreenHeader>

      {project.description ? (
        <p className="mb-8 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
      ) : null}

      <Section title="Listo para hacer" hint="Pasos que podés empezar ahora">
        {actionable.length ? (
          <div className="space-y-2.5">
            {actionable.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Por ahora no hay nada listo.</p>
        )}
      </Section>

      {waiting.length ? (
        <Section title="Esperando algo" hint="Se destraban solos">
          <div className="space-y-2.5">
            {waiting.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                blockedBy={blockedBy[task.id] ? `“${blockedBy[task.id][0]}”` : null}
              />
            ))}
          </div>
        </Section>
      ) : null}

      {done.length ? (
        <Section title="Hecho" hint={`${done.length} terminadas`}>
          <div className="space-y-2.5">
            {done.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        </Section>
      ) : null}
    </div>
  );
}

function Section({ title, hint, children }) {
  return (
    <section className="mb-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-[1.05rem] text-foreground">{title}</h2>
        {hint ? (
          <span className="text-[0.75rem] text-muted-foreground">{hint}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}