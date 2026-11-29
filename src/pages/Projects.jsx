import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getScope } from "@/lib/scope";
import { projectStats } from "@/lib/priority";
import ScreenHeader from "@/components/ScreenHeader";
import Spinner, { EmptyNote } from "@/components/Feedback";
import ProjectCard from "@/components/projects/ProjectCard";

export default function Projects() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    (async () => {
      const scope = await getScope();
      const [projectRes, taskRes] = await Promise.all([
        base44.entities.Project.filter(
          { ...scope, status: "active" },
          { limit: 100, sort: "-created_date" }
        ),
        base44.entities.Task.filter(
          { ...scope, status: { $ne: "archived" } },
          { limit: 400 }
        ),
      ]);
      setProjects(projectRes.items || []);
      setTasks(taskRes.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <ScreenHeader
        eyebrow="Proyectos"
        title="Cosas con más de un paso"
        subtitle="Cada una muestra dónde está y el único próximo paso que la mueve."
      />

      {loading ? (
        <Spinner label="Mirando tus proyectos…" />
      ) : projects.length === 0 ? (
        <EmptyNote
          title="Todavía no hay proyectos"
          body="Cualquier cosa con varios pasos se vuelve un proyecto en el momento en que la volcás."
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
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} stats={projectStats(project, tasks)} />
          ))}
        </div>
      )}
    </div>
  );
}