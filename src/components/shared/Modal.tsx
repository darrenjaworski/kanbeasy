import { createPortal } from "react-dom";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { tc } from "../../theme/classNames";
import { ModalHeader } from "./ModalHeader";

const openModals: symbol[] = [];

type ModalProps = Readonly<{
  open: boolean;
  onClose: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  title?: string;
  children: ReactNode;
  className?: string;
}>;

/**
 * Accessible modal dialog with stacked-modal Escape handling, backdrop click,
 * and keyboard focus trapping.
 *
 * Open modals are tracked on a module-level stack so Escape closes only the
 * topmost modal (and ignores events already handled via `preventDefault()`).
 * While open, Tab/Shift+Tab cycle within the dialog and focus is restored to
 * the previously focused element on close.
 *
 * When `title` is provided, renders a standard ModalHeader automatically
 * (with optional `icon`) and derives `aria-labelledby` from the title.
 *
 * @example
 * <Modal open={open} onClose={closeFn} icon={SettingsGearIcon} title="Settings">
 *   <p>Content</p>
 * </Modal>
 */
export function Modal({
  open,
  onClose,
  icon,
  title,
  children,
  className = "",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  // useId guarantees a unique, valid id even when two modals share a title.
  const generatedTitleId = useId();
  const titleId = title ? generatedTitleId : undefined;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const token = Symbol("modal");
    openModals.push(token);
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.defaultPrevented) return;
      if (openModals[openModals.length - 1] !== token) return;
      onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      const index = openModals.indexOf(token);
      if (index !== -1) openModals.splice(index, 1);
      if (openModals.length === 0) {
        document.body.style.overflow = "";
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-xs"
        aria-label="Close modal"
        onClick={onClose}
        tabIndex={-1}
        data-testid="modal-backdrop"
      />
      <dialog
        ref={dialogRef}
        open
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 w-full h-dvh flex flex-col overflow-hidden border sm:max-w-md sm:h-auto sm:max-h-[85vh] sm:rounded-lg ${tc.border} bg-surface text-text p-0 shadow-xl outline-none ${className}`}
      >
        {title && (
          <div className="px-4 py-3 sm:pt-4 sm:pb-2 shrink-0">
            <ModalHeader
              icon={icon}
              title={title}
              titleId={generatedTitleId}
              onClose={onClose}
            />
          </div>
        )}
        {title ? (
          <div className="px-4 pb-4 pt-0 sm:pt-2 overflow-y-auto">
            {children}
          </div>
        ) : (
          children
        )}
      </dialog>
    </div>,
    document.body,
  );
}
