import React from "react";

export default function LoginPrompt() {
  const target = `/login?returnTo=${encodeURIComponent(
    window.location.pathname + window.location.search
  )}`;

  return (
    <div className="animate-soft-in rounded-3xl border border-border bg-card px-6 py-9 text-center shadow-soft">
      <h2 className="font-heading text-[1.15rem] text-foreground">
        Iniciá sesión para conectar tu calendario
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Tu calendario se conecta a tu propia cuenta de Google, así que primero necesitamos saber
        quién sos.
      </p>
      <a
        href={target}
        className="mt-6 inline-block rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90"
      >
        Iniciar sesión
      </a>
    </div>
  );
}