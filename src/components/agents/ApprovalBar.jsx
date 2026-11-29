import React from "react";
import { Button } from "@/components/ui/button";

export default function ApprovalBar({ state, onApprove, onDiscard }) {
  const saving = state === "saving";
  return (
    <div className="rounded-2xl border border-border bg-secondary/70 px-4 py-3">
      <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
        {saving ? "Guardando…" : "Esperando tu aprobación"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          className="rounded-xl"
          onClick={onApprove}
          disabled={saving}
        >
          {saving ? "Guardando…" : "Aprobar y guardar"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="rounded-xl"
          onClick={onDiscard}
          disabled={saving}
        >
          Descartar
        </Button>
      </div>
    </div>
  );
}