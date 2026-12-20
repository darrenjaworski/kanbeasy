import { createContext } from "react";

type ToastAction = Readonly<{
  label: string;
  onClick: () => void;
}>;

export type ToastOptions = Readonly<{
  message: string;
  action?: ToastAction;
  onDismiss?: () => void;
}>;

export type ToastContextValue = Readonly<{
  /** Shows a toast, replacing any current one, and returns its id. */
  show: (options: ToastOptions) => number;
  /** Dismisses the toast with `id`, or the current toast when `id` is omitted. */
  dismiss: (id?: number) => void;
}>;

export const ToastContext = createContext<ToastContextValue | undefined>(
  undefined,
);
