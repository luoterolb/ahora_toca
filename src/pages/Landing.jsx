import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowRight, Brain, CalendarDays, ListChecks } from "lucide-react";

const BENEFITS = [
  {
    icon: Brain,
    title: "Volcá y listo",
    body: "Escribí todo junto, como te salga. Se ordena solo: sin planillas, sin etiquetas, sin configurar nada.",
  },
  {
    icon: ListChecks,
    title: "Tres cosas, no treinta",
    body: "Te mostramos solo las próximas tres acciones posibles, según fechas y dependencias. El resto queda esperando su turno.",
  },
  {
    icon: CalendarDays,
    title: "Tus compromisos a la vista",
    body: "Conectá Google Calendar, en modo solo lectura, y mirá los eventos del día junto a lo que tenés pendiente.",
  },
];

const STEPS = [
  "Volcá lo que tenés en la cabeza. Varias cosas juntas, frases a medias, sin orden.",
  "Se ordena en tareas y proyectos concretos, con sus pasos y sus dependencias.",
  "Mirás tus próximas tres acciones y empezás por una.",
];

export default function Landing() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    base44.auth
      .isAuthenticated()
      .then((value) => setSignedIn(Boolean(value)))
      .catch(() => setSignedIn(false));
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <span className="font-heading text-[1.4rem] font-medium tracking-title">Ahora Toca</span>
        {signedIn ? (
          <Link
            to="/focus"
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90"
          >
            Ir a mi espacio
          </Link>
        ) : (
          <Link
            to="/login"
            className="rounded-full border border-border px-5 py-2 text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
          >
            Iniciar sesión
          </Link>
        )}
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-5 pb-14 pt-8 text-center sm:px-8 sm:pt-14">
          <p className="text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
            Organización personal
          </p>
          <h1 className="mt-4 font-heading text-[2.6rem] font-medium leading-[1.05] tracking-title sm:text-[3.6rem]">
            Una cosa a la vez.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[1.05rem] leading-relaxed text-foreground">
            Organizá tus pendientes sin tener que organizar cada minuto de tu día.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Ahora Toca recibe lo que tenés dando vueltas, anotado como salga, y lo convierte en tareas y
            proyectos concretos. Después te muestra solo las próximas acciones que tienen sentido, junto a
            los compromisos de tu Google Calendar.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to={signedIn ? "/focus" : "/register"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground transition-opacity duration-300 hover:opacity-90 sm:w-auto"
            >
              {signedIn ? "Ir a mi espacio" : "Empezar"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center rounded-2xl border border-border bg-card px-7 py-3.5 text-sm font-medium text-foreground transition-colors duration-300 hover:bg-muted sm:w-auto"
            >
              Iniciar sesión
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
          <div className="grid gap-3 sm:grid-cols-3">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-[1.6rem] border border-border bg-card p-6 shadow-soft"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.7} />
                  </span>
                  <h2 className="mt-4 font-heading text-[1.05rem] font-medium text-foreground">
                    {benefit.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{benefit.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 pb-20 sm:px-8">
          <h2 className="font-heading text-[1.3rem] font-medium tracking-title text-foreground">
            Cómo funciona
          </h2>
          <ol className="mt-6 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft font-heading text-[0.8rem] text-primary">
                  {index + 1}
                </span>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-8 text-center sm:px-8">
        <p className="font-heading text-sm text-foreground">Ahora Toca</p>
        <p className="mt-1 text-xs text-muted-foreground">Una cosa a la vez.</p>
      </footer>
    </div>
  );
}