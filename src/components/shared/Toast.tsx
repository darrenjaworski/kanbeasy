import { useContext, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { tc } from "../../theme/classNames";
import { ThemeContext } from "../../theme/ThemeContext";
import type { ToastOptions } from "./ToastContext";

export type ActiveToast = ToastOptions & Readonly<{ id: number }>;

type ToastProps = Readonly<{
  toast: ActiveToast | null;
  onDismiss: () => void;
  onPauseChange: (paused: boolean) => void;
}>;

export function Toast({ toast, onDismiss, onPauseChange }: ToastProps) {
  // Remember where focus was before it moved into the toast so it can be
  // restored when the toast goes away (dismissed or timed out).
  // The owl buddy also lives in the bottom-left corner (40px button at
  // left-4); start the toast past it. Read the context directly so the toast
  // still renders without a ThemeProvider (e.g. in isolated tests).
  const owlVisible = useContext(ThemeContext)?.owlModeEnabled ?? false;
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const focusInsideRef = useRef(false);

  useEffect(() => {
    if (toast || !focusInsideRef.current) return;
    const target = returnFocusRef.current;
    focusInsideRef.current = false;
    returnFocusRef.current = null;
    if (target?.isConnected) target.focus();
  }, [toast]);

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`fixed bottom-4 ${owlVisible ? "left-18" : "left-4"} z-[60] pointer-events-none`}
      data-testid="toast-region"
      data-focus-trap-allow=""
    >
      {toast && (
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-lg border ${tc.border} ${tc.glassOpaque} ${tc.text} px-3.5 py-2.5 text-sm shadow-lg`}
          onMouseEnter={() => onPauseChange(true)}
          onMouseLeave={() => onPauseChange(false)}
          onFocus={(e) => {
            const related = e.relatedTarget;
            if (
              related instanceof HTMLElement &&
              !e.currentTarget.contains(related)
            ) {
              returnFocusRef.current = related;
              focusInsideRef.current = true;
            }
            onPauseChange(true);
          }}
          onBlur={(e) => {
            const related = e.relatedTarget;
            if (
              !(related instanceof Node) ||
              !e.currentTarget.contains(related)
            ) {
              focusInsideRef.current = false;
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
