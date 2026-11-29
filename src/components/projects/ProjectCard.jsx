import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Tag from "@/components/Tag";
import { categoryLabel } from "@/lib/constants";

export default function ProjectCard({ project, stats }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="block animate-soft-in rounded-[1.6rem] border border-border bg-card p-5 shadow-soft transition-shadow duration-500 hover:shadow-lift sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-heading text-[1.2rem] font-medium leading-snug tracking-title text-foreground">
            {project.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Tag dot={project.category}>{categoryLabel(project.category)}</Tag>
            <Tag>
              {stats.done.length} de {stats.total} listas
            </Tag>
          </div>
        </div>
        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.7} />
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700"
          style={{ width: `${stats.progress}%` }}
        />
      </div>

      <div className="mt-4 rounded-2xl bg-mist px-4 py-3">
        <p className="text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
          Próximo paso
        </p>
        <p className="mt-1 text-sm leading-snug text-foreground">
          {stats.next ? stats.next.title : "Sin pasos abiertos por ahora"}
        </p>
      </div>
    </Link>
  );
}