import type { LucideIcon } from "lucide-react";

/** Título de sección con el ícono en un cuadro menta (pestañas del expediente). */
export default function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-lg font-semibold text-ink">
      <span
        aria-hidden="true"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-accent-100 text-accent-700"
      >
        <Icon size={17} />
      </span>
      {children}
    </h2>
  );
}
