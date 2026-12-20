import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const ALLOWED_REGION_SELECTOR = "[data-focus-trap-allow]";

function isVisible(el: HTMLElement): boolean {
  if (el.hidden || el.closest("[hidden]")) return false;
  const style = window.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden";
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => !el.hasAttribute("disabled") && isVisible(el));
}

function getAllowedFocusables(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(ALLOWED_REGION_SELECTOR),
  ).flatMap((region) => getFocusableElements(region));
}

function isInAnotherDialog(el: HTMLElement | null, self: HTMLElement): boolean {
  if (!el) return false;
  return Array.from(
    document.querySelectorAll<HTMLElement>('[role="dialog"]'),
  ).some((dialog) => dialog !== self && dialog.contains(el));
}

/**
 * Traps keyboard Tab navigation inside `containerRef` while `active` is true,
 * and restores focus to the previously focused element on deactivation.
 *
 * Focusable regions marked with `data-focus-trap-allow` (e.g. toasts rendered
 * above a modal) are included in the cycle so keyboard users can reach them.
 * The listener lives on `document` so Tab presses made inside an allowed
 * region are handled, but only the dialog containing focus participates —
 * nested modals keep their own trap.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
): void {
  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (!container.contains(document.activeElement)) {
      const focusable = getFocusableElements(container);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        if (!container.hasAttribute("tabindex")) {
          container.setAttribute("tabindex", "-1");
        }
        container.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLElement &&
        isInAnotherDialog(activeEl, container)
      ) {
        return;
      }

      const dialogFocusable = getFocusableElements(container);
      const toastFocusable = getAllowedFocusables();
      const focusable = [...dialogFocusable, ...toastFocusable];

      if (focusable.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const toastFirst = toastFocusable[0];
      const toastLast = toastFocusable[toastFocusable.length - 1];
      const inToast = toastFocusable.some(
        (el) => el === activeEl || el.contains(activeEl),
      );
      const inDialog = activeEl instanceof Node && container.contains(activeEl);

      if (e.shiftKey) {
        if (inToast && activeEl === toastFirst) {
          e.preventDefault();
          dialogFocusable[dialogFocusable.length - 1]?.focus();
        } else if (!inToast && activeEl === first) {
          e.preventDefault();
          (toastLast ?? last).focus();
        } else if (!inDialog) {
          e.preventDefault();
          last.focus();
        }
      } else if (inToast) {
        if (activeEl === toastLast) {
          e.preventDefault();
          first.focus();
        }
      } else if (activeEl === last) {
        e.preventDefault();
        (toastFirst ?? first).focus();
      } else if (!inDialog) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, active]);
}
