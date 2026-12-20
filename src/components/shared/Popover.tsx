import {
  useEffect,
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
 * on pointer-down outside the popover or its anchor, and returns focus to the
 * anchor when it closes while focus is inside.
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
  const wasOpen = useRef(false);
  const returnFocusRef = useRef(false);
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

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        wasOpen.current = false;
        if (returnFocusRef.current) anchorRef.current?.focus();
        returnFocusRef.current = false;
      }
      return;
    }
    wasOpen.current = true;

    // Capture phase so a surrounding modal's own Escape handler never sees it
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      returnFocusRef.current =
        popoverRef.current?.contains(document.activeElement) ?? false;
      onClose();
    };
    const onPointerDown = (event: Event) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target)) {
        // Interacting with the popover: if it closes, put focus back on the anchor
        returnFocusRef.current = true;
        return;
      }
      if (anchorRef.current?.contains(target)) return;
      returnFocusRef.current = false;
      onClose();
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, onClose, anchorRef]);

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
