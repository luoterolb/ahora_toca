import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import ScreenHeader from "@/components/ScreenHeader";
import Spinner, { EmptyNote } from "@/components/Feedback";
import Tag from "@/components/Tag";

const COUNTERS = [
  { key: "tasks", label: "Tareas" },
  { key: "projects", label: "Proyectos" },
  { key: "ideas", label: "Ideas" },
];

export default function Admin() {
  const { user, isLoadingAuth } = useAuth();
  const isAdmin = user?.role === "admin";
  const [counts, setCounts] = useState(null);
  const [loadingCounts, setLoadingCounts] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoadingAuth || !isAdmin) return undefined;
    let active = true;
    setLoadingCounts(true);
    setError("");
    Promise.all([
      base44.entities.Task.count({}),
      base44.entities.Project.count({}),
      base44.entities.Idea.count({}),
    ])
      .then(([tasks, projects, ideas]) => {
        if (active) setCounts({ tasks, projects, ideas });
      })
      .catch(() => {
        if (active) setError("No pudimos leer los contadores de la app.");
      })
      .finally(() => {
        if (active) setLoadingCounts(false);
      });
    return () => {
      active = false;
    };
  }, [isLoadingAuth, isAdmin]);

  if (isLoadingAuth) {
    return <Spinner label="Verificando tu acceso…" />;
  }

  if (!user || !isAdmin) {
    return (
      <EmptyNote
        title="No tenés acceso"
        body="Esta sección es solo para administración. Seguí usando tus secciones personales."
      />
    );
  }

  return (
    <div>
      <ScreenHeader
        eyebrow="Solo administración"
        title="Administración"
        subtitle="Un panorama general de la app. Acá no se muestra el contenido personal de otras personas."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Tag tone="soft">Tu rol: Administración</Tag>
        <Tag>{user.email}</Tag>
      </div>

      {loadingCounts && !counts ? (
        <Spinner label="Contando lo que hay…" />
      ) : error ? (
        <p className="rounded-2xl bg-warn px-4 py-3 text-sm leading-relaxed text-warn">{error}</p>
      ) : counts ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {COUNTERS.map((counter) => (
              <div
                key={counter.key}
                className="rounded-3xl border border-border bg-card px-5 py-6 text-center shadow-soft"
              >
                <p className="font-heading text-[2rem] leading-none text-foreground">
                  {counts[counter.key]}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {counter.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Son los totales de toda la app, incluidas las completadas y archivadas.
          </p>
        </>
      ) : null}
    </div>
  );
}