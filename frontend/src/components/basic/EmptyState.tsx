import clsx from "clsx";
import type { LucideIcon } from "lucide-react";

/** Estado vacío: ícono decorativo en cuadro menta y el mensaje de siempre. */
export default function EmptyState({
  icon: Icon,
  children,
  className,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex items-center gap-3 rounded-card border border-dashed border-line bg-surface-sunken p-4",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-accent-100 text-accent-700"
      >
        <Icon size={18} />
      </span>
      <p className="text-sm text-ink-muted">{children}</p>
    </div>
  );
}
