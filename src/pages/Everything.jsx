import React, { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { getScope } from "@/lib/scope";
import { CATEGORIES, categoryLabel } from "@/lib/constants";
import ScreenHeader from "@/components/ScreenHeader";
import FilterChips from "@/components/FilterChips";
import Spinner, { EmptyNote } from "@/components/Feedback";
import { ItemLinkRow } from "@/components/TaskRow";

const TABS = [
  { key: "all", label: "Todo" },
  { key: "tasks", label: "Tareas" },
  { key: "reminders", label: "Recordatorios" },
  { key: "projects", label: "Proyectos" },
  { key: "ideas", label: "Ideas" },
  { key: "completed", label: "Completadas" },
];

const CATEGORY_OPTIONS = [
  { key: "all", label: "Todas las categorías" },
  ...CATEGORIES.map((category) => ({ key: category, label: categoryLabel(category) })),
];

export default function Everything() {
  const [tab, setTab] = useState("all");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [projectNames, setProjectNames] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    const scope = await getScope();
    const categoryFilter = category === "all" ? {} : { category };

    const tasks = async (extra) => {
      const res = await base44.entities.Task.filter(
        { ...scope, ...categoryFilter, ...extra },
        { limit: 200, sort: "-created_date" }
      );
      return (res.items || []).map((item) => ({ kind: "task", item }));
    };

    let next = [];

    if (tab === "projects") {
      const res = await base44.entities.Project.filter(
        { ...scope, ...categoryFilter },
        { limit: 100, sort: "-created_date" }
      );
      next = (res.items || []).map((item) => ({ kind: "project", item }));
    } else if (tab === "ideas") {
      const res = await base44.entities.Idea.filter(
        { ...scope, ...categoryFilter },
        { limit: 200, sort: "-created_date" }
      );
      next = (res.items || []).map((item) => ({ kind: "idea", item }));
    } else if (tab === "completed") {
      next = await tasks({ status: "done" });
    } else if (tab === "tasks") {
      next = await tasks({ status: "todo", item_type: "task" });
    } else if (tab === "reminders") {
      next = await tasks({ status: "todo", item_type: "reminder" });
    } else {
      const [taskRows, projectRes, ideaRes] = await Promise.all([
        tasks({ status: "todo" }),
        base44.entities.Project.filter(
          { ...scope, ...categoryFilter, status: "active" },
          { limit: 100 }
        ),
        base44.entities.Idea.filter({ ...scope, ...categoryFilter }, { limit: 200 }),
      ]);
      next = [
        ...taskRows,
        ...(projectRes.items || []).map((item) => ({ kind: "project", item })),
        ...(ideaRes.items || []).map((item) => ({ kind: "idea", item })),
      ];
    }

    const projectRes = await base44.entities.Project.filter({ ...scope }, { limit: 100 });
    const names = {};
    (projectRes.items || []).forEach((project) => {
      names[project.id] = project.title;
    });
    setProjectNames(names);
    setRows(next);
    setLoading(false);
  }, [tab, category]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <ScreenHeader
        eyebrow="Todo"
        title="Todo, en un solo lugar"
        subtitle="Solo si querés mirar. No hace falta empezar por acá."
      />

      <div className="mb-4 space-y-2.5">
        <FilterChips options={TABS} value={tab} onChange={setTab} />
        <FilterChips options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyNote
          title="No hay nada con este filtro"
          body="Probá con otro filtro, o volcá algo nuevo."
        />
      ) : (
        <div className="space-y-2.5">
          {rows.map((row) => (
            <ItemLinkRow
              key={`${row.kind}-${row.item.id}`}
              kind={row.kind}
              item={row.item}
              projectName={row.item.project_id ? projectNames[row.item.project_id] : null}
            />
          ))}
        </div>
      )}
    </div>
  );
}