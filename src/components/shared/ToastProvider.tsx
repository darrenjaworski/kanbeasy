import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Toast, type ActiveToast } from "./Toast";
import {
  ToastContext,
  type ToastContextValue,
  type ToastOptions,
} from "./ToastContext";

const AUTO_DISMISS_MS = 6000;

export function ToastProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const [paused, setPaused] = useState(false);
  const nextIdRef = useRef(1);
  const remainingRef = useRef(AUTO_DISMISS_MS);
  const startedAtRef = useRef(0);
  // The current toast, kept in sync from the event handlers below (never during
  // render) so `dismiss(id)` can check identity before React commits.
  const toastRef = useRef<ActiveToast | null>(null);

  const dismiss = useCallback((id?: number) => {
    const current = toastRef.current;
    if (!current) return;
    // A scoped dismiss only closes the toast it was issued for, so a stale
    // caller can never close a newer, unrelated toast.
    if (id !== undefined && current.id !== id) return;
    toastRef.current = null;
    setToast(null);
    setPaused(false);
    current.onDismiss?.();
  }, []);

  const show = useCallback((options: ToastOptions) => {
    const next: ActiveToast = {
      ...options,
      id: nextIdRef.current++,
    };
    const previous = toastRef.current;
    toastRef.current = next;
    remainingRef.current = AUTO_DISMISS_MS;
    setPaused(false);
    setToast(next);
    previous?.onDismiss?.();
    return next.id;
  }, []);

  useEffect(() => {
    if (!toast || paused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      dismiss(toast.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [toast, paused, dismiss]);

  const value = useMemo<ToastContextValue>(
    () => ({ show, dismiss }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast
        toast={toast}
        onDismiss={() => {
          if (toast) dismiss(toast.id);
        }}
        onPauseChange={setPaused}
      />
    </ToastContext.Provider>
  );
}
