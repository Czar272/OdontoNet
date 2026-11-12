import SmileIllustration from "../../components/brand/SmileIllustration";

interface AuthShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * Marco de las pantallas públicas: inicio de sesión y recuperación. Panel
 * azul marino con la ilustración (decorativo) y el formulario a la derecha.
 */
export default function AuthShell({
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1.15fr_1fr]">
      <div
        aria-hidden="true"
        className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-primary-hover to-[#1f4a6e] p-12 lg:flex"
      >
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(214,236,228,0.16),rgba(214,236,228,0)_70%)]" />
        <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-accent-100 text-accent-700">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round">
            <path d="M7 4c-2 0-3.5 1.6-3.5 4 0 3 1.5 4.5 2 7 .4 2.3 1 5 2.5 5 1.4 0 1.6-3 2.5-5 .3-.7 1.3-.7 1.6 0 .9 2 1.1 5 2.5 5 1.5 0 2.1-2.7 2.5-5 .5-2.5 2-4 2-7 0-2.4-1.5-4-3.5-4-2 0-3 1-5 1S9 4 7 4z" />
          </svg>
        </span>
        <SmileIllustration className="relative w-full max-w-xl self-center" />
        <span />
      </div>

      <div className="flex items-center justify-center bg-surface-canvas p-6 sm:p-10 lg:bg-surface">
        <div className="flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-8 shadow-raised lg:p-0 lg:shadow-none">
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink">{title}</h1>

          {description && (
            <p className="-mt-2 text-sm text-ink-muted">{description}</p>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
