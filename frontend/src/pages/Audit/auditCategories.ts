import {
  CalendarDays,
  FileDown,
  ImageIcon,
  Settings,
  Stethoscope,
  User,
  Activity,
  type LucideIcon,
} from "lucide-react";

import type { ActionCategory } from "./auditLabels";

/** Color e ícono de cada grupo de acciones (decorativos: el texto de la acción es el dato). */
export const ACTION_CATEGORIES: Record<ActionCategory, { color: string; icon: LucideIcon }> = {
  patient: { color: "#13294b", icon: User },
  appointment: { color: "#1d4ed8", icon: CalendarDays },
  clinical: { color: "#0d5a49", icon: Stethoscope },
  image: { color: "#6d28d9", icon: ImageIcon },
  periodontal: { color: "#b42318", icon: Activity },
  report: { color: "#93370d", icon: FileDown },
  admin: { color: "#475467", icon: Settings },
};
