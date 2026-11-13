import clsx from "clsx";

interface AvatarProps {
  /** Iniciales (1–2 letras). */
  initials: string;
  /** Color de fondo (p. ej. el del doctor); sin color, menta. */
  color?: string;
  shape?: "circle" | "square";
  className?: string;
}

/** Avatar decorativo con iniciales: no lo leen los lectores de pantalla. */
export default function Avatar({ initials, color, shape = "circle", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "grid h-8 w-8 shrink-0 place-items-center text-[11px] font-bold",
        shape === "circle" ? "rounded-full" : "rounded-[10px]",
        color ? "text-white" : "bg-accent-100 text-accent-800",
        className,
      )}
      style={color ? { backgroundColor: color } : undefined}
    >
      {initials}
    </span>
  );
}
