import { useEffect, useId } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** "lg" para contenidos anchos (visor de imágenes). */
  size?: "md" | "lg";
  children: React.ReactNode;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  size = "md",
  children,
}: ModalProps) {
  const titleId = useId();

  // Cerrar con Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-gray-950/45 backdrop-blur-[2px]"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-card border border-line-subtle bg-surface p-6 shadow-modal ${size === "lg" ? "max-w-4xl" : "max-w-2xl"}`}
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && (
            <h2 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
              {title}
            </h2>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 ml-auto rounded-control p-2 text-ink-muted transition hover:bg-gray-100 hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div>{children}</div>
      </div>
    </div>
  );
}
