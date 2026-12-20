import { createPortal } from "react-dom";
import { tc } from "../../theme/classNames";
import type { ToastOptions } from "./ToastContext";

export type ActiveToast = ToastOptions & Readonly<{ id: number }>;

type ToastProps = Readonly<{
  toast: ActiveToast | null;
  onDismiss: () => void;
  onPauseChange: (paused: boolean) => void;
}>;

export function Toast({ toast, onDismiss, onPauseChange }: ToastProps) {
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 left-4 z-[60] pointer-events-none"
      data-testid="toast-region"
    >
      {toast && (
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-lg border ${tc.border} ${tc.glassOpaque} ${tc.text} px-3.5 py-2.5 text-sm shadow-lg`}
          onMouseEnter={() => onPauseChange(true)}
          onMouseLeave={() => onPauseChange(false)}
          onFocus={() => onPauseChange(true)}
          onBlur={(e) => {
            const related =
              e.relatedTarget instanceof Node ? e.relatedTarget : null;
            if (!e.currentTarget.contains(related)) {
              onPauseChange(false);
            }
          }}
          data-testid="toast"
        >
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                const fn = toast.action?.onClick;
                onDismiss();
                fn?.();
              }}
              className={`font-medium text-accent hover:underline cursor-pointer rounded-xs ${tc.focusRing}`}
              data-testid="toast-action"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className={`-mr-1 inline-flex size-6 items-center justify-center rounded-md ${tc.textFaint} ${tc.textHover} ${tc.bgHover} transition-colors cursor-pointer ${tc.focusRing}`}
            data-testid="toast-dismiss"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
