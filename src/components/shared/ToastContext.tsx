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
  show: (options: ToastOptions) => void;
  dismiss: () => void;
}>;

export const ToastContext = createContext<ToastContextValue | undefined>(
  undefined,
);
