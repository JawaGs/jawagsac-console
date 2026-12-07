import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "./cx";

export interface DialogProps {
  open: boolean;
  /** Called on Escape, the close button or a click on the backdrop. */
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons shown at the bottom, e.g. Cancel / Confirm. */
  actions?: ReactNode;
  className?: string;
}

/**
 * Modal dialog built on the native <dialog> element: showModal() makes the
 * rest of the page inert, traps focus and handles Escape. Focus goes back to
 * the element that opened it when it closes.
 */
export function Dialog({ open, onClose, title, description, children, actions, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      returnFocus.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Escape fires "cancel": keep the dialog controlled by the open prop.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the <dialog> itself (not its content) is a click on the backdrop.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cx(
        "m-auto w-full max-w-lg rounded-lg border border-border bg-surface p-0 text-text shadow-xl",
        "backdrop:bg-canvas/70 backdrop:backdrop-blur-sm",
        className,
      )}
    >
      <div className="p-6">
        <header className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md px-2 py-1 text-muted hover:bg-surface-raised hover:text-text focus-visible:outline-2 focus-visible:outline-focus"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>
        {children}
        {actions && <footer className="mt-6 flex justify-end gap-2">{actions}</footer>}
      </div>
    </dialog>
  );
}
