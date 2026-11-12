import clsx from "clsx";

/** Etiqueta Activo/Inactivo (u otro texto) con punto de color. */
export default function StatusBadge({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
        "before:h-1.5 before:w-1.5 before:rounded-full before:bg-current",
        active ? "bg-success-soft text-success" : "bg-gray-100 text-gray-600",
      )}
    >
      {children}
    </span>
  );
}
