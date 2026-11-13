import clsx from "clsx";
import { KeyRound, LogOut } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { getNavigation } from "../config/navigation";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../types/auth";

/** Iniciales para el avatar decorativo del usuario. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => part && !/^(dr|dra)\.?$/i.test(part))
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const accountLink =
  "flex items-center gap-2 rounded-control px-2.5 py-2 text-sm font-medium transition";

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navItems = getNavigation(user?.role);

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      {/* Barra superior: marca, navegación y cuenta */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
        <div className="flex h-16 items-center gap-6 px-6">
          <div className="min-w-0 shrink-0 leading-tight">
            <p className="text-lg font-bold tracking-tight text-primary">OdontoNet</p>

            {user && (
              <p
                className="max-w-[14rem] truncate text-xs text-ink-muted"
                data-testid="clinic-name"
              >
                {user.clinic.name}
              </p>
            )}
          </div>

          <nav className="-mb-px flex h-full min-w-0 items-stretch gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center whitespace-nowrap border-b-2 px-3 text-sm transition",
                    isActive
                      ? "border-primary font-semibold text-primary"
                      : "border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            {user && (
              <div className="mr-2 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 place-items-center rounded-full bg-accent-100 text-xs font-bold text-accent-800"
                >
                  {initials(user.name)}
                </span>
                <div className="leading-tight" data-testid="current-user">
                  <p className="max-w-[10rem] truncate text-sm font-semibold text-ink">
                    {user.name}
                  </p>
                  <p className="text-xs text-ink-muted">{ROLE_LABELS[user.role]}</p>
                </div>
              </div>
            )}

            <NavLink
              to="/account/password"
              title="Cambiar contraseña"
              className={({ isActive }) =>
                clsx(
                  accountLink,
                  isActive
                    ? "bg-primary-soft text-primary"
                    : "text-ink-muted hover:bg-gray-100 hover:text-ink",
                )
              }
            >
              <KeyRound size={17} aria-hidden="true" />
              <span className="sr-only min-[1400px]:not-sr-only">Cambiar contraseña</span>
            </NavLink>

            <button
              type="button"
              onClick={logout}
              title="Cerrar sesión"
              className={clsx(accountLink, "text-ink-muted hover:bg-gray-100 hover:text-ink")}
            >
              <LogOut size={17} aria-hidden="true" />
              <span className="sr-only min-[1400px]:not-sr-only">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 px-6 py-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
