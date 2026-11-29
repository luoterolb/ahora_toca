import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Inbox, Target, FolderOpen, Layers, CalendarDays, Sparkles, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const NAV_ITEMS = [
  { to: "/inbox", label: "Volcar ideas", icon: Inbox },
  { to: "/focus", label: "Foco", icon: Target },
  { to: "/projects", label: "Proyectos", icon: FolderOpen },
  { to: "/calendar", label: "Calendario", icon: CalendarDays },
  { to: "/everything", label: "Todo", icon: Layers },
  { to: "/agents", label: "Agentes", icon: Sparkles },
];

const ADMIN_ITEM = { to: "/admin", label: "Administración", short: "Admin", icon: ShieldCheck };

const linkClass = ({ isActive }) =>
  [
    "whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-all duration-300",
    isActive
      ? "bg-accent text-accent-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  ].join(" ");

export default function Layout() {
  const { user } = useAuth();
  const navItems = user?.role === "admin" ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-veil backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <NavLink to="/focus" className="flex items-baseline gap-2.5">
            <span className="font-heading text-[1.4rem] font-medium tracking-title text-foreground">
              Ahora Toca
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              una cosa a la vez
            </span>
          </NavLink>
          <nav className="no-scrollbar hidden min-w-0 items-center gap-1 overflow-x-auto sm:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 pb-32 pt-8 sm:px-8 sm:pb-24">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-veil backdrop-blur-md sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="no-scrollbar mx-auto flex max-w-md items-stretch justify-start gap-1 overflow-x-auto px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "flex min-w-[3.6rem] flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-center text-[0.65rem] leading-tight transition-colors duration-300",
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground",
                  ].join(" ")
                }
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                {item.short || item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}