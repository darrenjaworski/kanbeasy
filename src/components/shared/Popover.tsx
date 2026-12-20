import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export type PopoverProps = Readonly<{
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
}>;

const GAP = 6;
const EDGE = 8;

/**
 * Fixed-position popover portalled to document.body, anchored to `anchorRef`.
 * Closes on Escape (without letting the event reach a surrounding modal) and
 * on pointer-down outside the popover or its anchor. Escape returns focus to
 * the anchor if it was inside. A consumer that closes the popover from inside
 * (e.g. a chosen menu item) decides where focus goes.
 */
export function Popover({
  open,
  onClose,
  anchorRef,
  align = "end",
  children,
  className = "",
  "data-testid": testId,
}: PopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open) return;

    const place = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const popover = popoverRef.current;
      const width = popover?.offsetWidth ?? 0;
      const height = popover?.offsetHeight ?? 0;

      let left = align === "end" ? rect.right - width : rect.left;
      left = Math.min(Math.max(EDGE, left), window.innerWidth - width - EDGE);
      const top = Math.min(
        rect.bottom + GAP,
        Math.max(EDGE, window.innerHeight - height - GAP),
      );
      setPosition({ top, left });
    };

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, align, anchorRef]);

  // Consumers pass inline callbacks; read the latest one without
  // re-subscribing the document listeners on every render.
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;

    // Capture phase so a surrounding modal's own Escape handler never sees it
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      // Focus would otherwise fall to <body> when the popover unmounts
      if (popoverRef.current?.contains(document.activeElement)) {
        anchorRef.current?.focus();
      }
      close();
    };
    // A press elsewhere closes it and leaves focus wherever the press put it.
    // The anchor is left alone: it usually toggles the popover itself.
    const onPointerDown = (event: Event) => {
      const target = event.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        anchorRef.current?.contains(target)
      ) {
        return;
      }
      close();
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, anchorRef]);

  if (!open) return null;

  return createPortal(
    <div
      ref={popoverRef}
      data-testid={testId}
      style={{ top: position.top, left: position.left }}
      className={`fixed z-50 ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
}
