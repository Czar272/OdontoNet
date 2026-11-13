import { doctorInitials } from "../../pages/Agenda/agendaColors";

interface DoctorTagProps {
  name: string;
  /** Color del doctor en la agenda; sin color se muestra solo el nombre. */
  color?: string;
  className?: string;
}

/** Nombre del doctor con sus iniciales en su color (decorativas). */
export default function DoctorTag({ name, color, className }: DoctorTagProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
      {color && (
        <span
          aria-hidden="true"
          className="rounded px-1 text-[10px] font-bold leading-4 text-white"
          style={{ backgroundColor: color }}
        >
          {doctorInitials(name)}
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}
