import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 py-20 text-center">
      <span
        aria-hidden="true"
        className="grid h-16 w-16 place-items-center rounded-[20px] bg-warning-soft text-warning"
      >
        <ShieldAlert size={32} />
      </span>

      <h1 className="text-3xl font-bold tracking-tight">Acceso denegado</h1>

      <p className="max-w-md text-ink-muted">
        Tu rol no tiene permiso para ver esta sección. Si crees que es un error,
        contacta a la administración de tu clínica.
      </p>

      <Link
        to="/dashboard"
        className="inline-flex items-center rounded-control bg-primary px-4 py-2 text-sm font-semibold text-primary-fg shadow-card transition hover:bg-primary-hover"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
