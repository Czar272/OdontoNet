import { Check, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";

import type { AlertTone } from "./alertClasses";

const DEFAULT_ICONS: Record<AlertTone, LucideIcon> = {
  danger: X,
  warning: TriangleAlert,
  success: Check,
  info: Info,
};

const BACKGROUNDS: Record<AlertTone, string> = {
  danger: "bg-danger-solid",
  warning: "bg-[#b45309]",
  success: "bg-[#047857]",
  info: "bg-[#1d4ed8]",
};

/** Círculo de color con el ícono del tipo de aviso (decorativo). */
export default function AlertIcon({ tone, icon }: { tone: AlertTone; icon?: LucideIcon }) {
  const Icon = icon ?? DEFAULT_ICONS[tone];
  return (
    <span
      aria-hidden="true"
      className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${BACKGROUNDS[tone]}`}
    >
      <Icon size={14} strokeWidth={2.4} />
    </span>
  );
}
