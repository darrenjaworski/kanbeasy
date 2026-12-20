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
  const toastRef = useRef<ActiveToast | null>(null);
  const previousRef = useRef<ActiveToast | null>(null);

  // Keep refs in sync after commit so callbacks (called from event handlers)
  // always read the current toast without mutating refs during render.
  useEffect(() => {
    if (!toast) return;
    const previous = previousRef.current;
    previousRef.current = toast;
    toastRef.current = toast;
    if (previous && previous.id !== toast.id) previous.onDismiss?.();
  }, [toast]);

  const dismiss = useCallback(() => {
    const current = toastRef.current;
    toastRef.current = null;
    previousRef.current = null;
    setToast(null);
    setPaused(false);
    current?.onDismiss?.();
  }, []);

  const show = useCallback((options: ToastOptions) => {
    const next: ActiveToast = {
      ...options,
      id: nextIdRef.current++,
    };
    remainingRef.current = AUTO_DISMISS_MS;
    setPaused(false);
    setToast(next);
  }, []);

  useEffect(() => {
    if (!toast || paused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      dismiss();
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
      <Toast toast={toast} onDismiss={dismiss} onPauseChange={setPaused} />
    </ToastContext.Provider>
  );
}
