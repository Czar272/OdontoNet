import type { LucideIcon } from "lucide-react";

interface SettingsLayoutProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * Pantallas de ajustes (Clínica, Cambiar contraseña): a la izquierda el ícono,
 * el título y la descripción; a la derecha el formulario.
 */
export default function SettingsLayout({ icon: Icon, title, description, children }: SettingsLayoutProps) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-col gap-3 lg:pt-2">
        <span
          aria-hidden="true"
          className="grid h-11 w-11 place-items-center rounded-[13px] bg-accent-100 text-accent-700"
        >
          <Icon size={22} />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem] sm:leading-9">{title}</h1>
        {description && <p className="text-ink-muted">{description}</p>}
      </div>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
