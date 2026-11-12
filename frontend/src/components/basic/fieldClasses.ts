/** Clases compartidas por Input, Select y Textarea. */
export const labelClass = "text-sm font-medium text-ink-body";

export const controlClass = [
  "rounded-control border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink",
  "placeholder:text-ink-subtle shadow-card outline-none transition",
  "hover:border-gray-400/60",
  "focus:border-primary focus:ring-4 focus:ring-focus",
  "aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/15",
  "disabled:cursor-not-allowed disabled:border-line disabled:bg-gray-100 disabled:text-ink-muted disabled:shadow-none",
].join(" ");
