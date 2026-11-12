import { useRef, type KeyboardEvent, type ReactNode } from "react";
import clsx from "clsx";

export interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  label: string;
  /**
   * Horizontal (por defecto) o vertical: en vertical las pestañas forman una
   * columna izquierda fija y el panel ocupa el resto del ancho.
   */
  orientation?: "horizontal" | "vertical";
  /** Contenido sobre las pestañas en la columna izquierda (solo vertical). */
  aside?: ReactNode;
  children: ReactNode;
}

/**
 * Pestañas accesibles (patrón WAI-ARIA): flechas, Inicio y Fin mueven el foco
 * y activan la pestaña. Solo se renderiza el panel activo.
 */
export default function Tabs({
  tabs,
  active,
  onChange,
  label,
  orientation = "horizontal",
  aside,
  children,
}: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const vertical = orientation === "vertical";

  const select = (index: number) => {
    const tab = tabs[(index + tabs.length) % tabs.length];
    onChange(tab.id);
    refs.current[tab.id]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    // Izquierda/derecha funcionan en ambas orientaciones; arriba/abajo, en vertical.
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ...(vertical ? { ArrowDown: index + 1, ArrowUp: index - 1 } : {}),
      Home: 0,
      End: tabs.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    }
  };

  const tabList = (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={
        vertical
          ? "flex flex-col gap-0.5"
          : "flex gap-1 overflow-x-auto border-b border-line"
      }
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={clsx(
              "whitespace-nowrap text-sm transition",
              vertical
                ? [
                    "rounded-control px-3 py-2 text-left",
                    isActive
                      ? "bg-primary font-semibold text-primary-fg shadow-card"
                      : "font-medium text-ink-body hover:bg-gray-100 hover:text-ink",
                  ]
                : [
                    "-mb-px border-b-2 px-4 py-2.5",
                    isActive
                      ? "border-primary font-semibold text-primary"
                      : "border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink",
                  ],
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  const panel = (
    <div
      role="tabpanel"
      id={`panel-${active}`}
      aria-labelledby={`tab-${active}`}
      className={vertical ? "min-w-0" : "pt-6"}
    >
      {children}
    </div>
  );

  if (!vertical) {
    return (
      <div>
        {tabList}
        {panel}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-4 shadow-card lg:sticky lg:top-20">
        {aside}
        <div className={clsx(aside && "border-t border-line-subtle pt-3")}>{tabList}</div>
      </div>
      {panel}
    </div>
  );
}
