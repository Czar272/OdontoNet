interface TableCardProps {
  /** Búsqueda y filtros en la cabecera de la tarjeta. */
  toolbar?: React.ReactNode;
  /** Pie de la tarjeta (paginación, «Cargar más»…). */
  footer?: React.ReactNode;
  /** Contenido del <table>: thead y tbody. */
  children: React.ReactNode;
  tableLabel?: string;
}

/** Tarjeta con barra de herramientas, tabla y pie. */
export default function TableCard({ toolbar, footer, children, tableLabel }: TableCardProps) {
  return (
    <div className="min-w-0 overflow-hidden rounded-card border border-line-subtle bg-surface shadow-card">
      {toolbar && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line-subtle bg-surface p-3.5">
          {toolbar}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm" aria-label={tableLabel}>
          {children}
        </table>
      </div>
      {footer}
    </div>
  );
}
