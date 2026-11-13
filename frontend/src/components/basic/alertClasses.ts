export type AlertTone = "danger" | "warning" | "success" | "info";

const SOFT: Record<AlertTone, string> = {
  danger: "bg-danger-soft",
  warning: "bg-warning-soft",
  success: "bg-success-soft",
  info: "bg-info-soft",
};

/**
 * Fondo y texto de un aviso (sin borde: el tipo lo marca el ícono de color).
 * La disposición (flex, padding) la pone cada aviso.
 */
export function alertClass(tone: AlertTone): string {
  return `rounded-control text-sm text-ink-body ${SOFT[tone]}`;
}
