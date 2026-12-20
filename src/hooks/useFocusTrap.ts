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

/** Active traps, innermost last. Only the topmost one handles Tab. */
const trapStack: HTMLElement[] = [];

function isVisible(el: HTMLElement): boolean {
  if (el.hidden || el.closest("[hidden]")) return false;
  const style = window.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden";
}

function getFocusableElements(container: Element): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => !el.hasAttribute("disabled") && isVisible(el));
}

/**
 * The Tab cycle for a trap: the container's focusables, then those inside any
 * `data-focus-trap-allow` region (e.g. a toast rendered above the modal).
 */
function getTabCycle(container: HTMLElement): HTMLElement[] {
  const allowed = Array.from(
    document.querySelectorAll(ALLOWED_REGION_SELECTOR),
  ).flatMap(getFocusableElements);
  return [...getFocusableElements(container), ...allowed];
}

/**
 * Traps keyboard Tab navigation inside `containerRef` while `active` is true,
 * and restores focus to the previously focused element on deactivation.
 *
 * Leaves focus untouched on activation if an element inside the container
 * already holds focus (e.g. an autofocused input).
 *
 * Focusables inside `data-focus-trap-allow` regions join the end of the cycle
 * so keyboard users can reach them. The trap moves focus itself on every Tab,
 * so the cycle doesn't depend on where those regions sit in the DOM. With
 * nested traps only the topmost one responds.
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

    trapStack.push(container);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || trapStack.at(-1) !== container) return;

      e.preventDefault();
      const cycle = getTabCycle(container);
      if (cycle.length === 0) {
        container.focus();
        return;
      }

      const current = cycle.indexOf(document.activeElement as HTMLElement);
      const step = e.shiftKey ? -1 : 1;
      const next =
        current === -1
          ? e.shiftKey
            ? cycle.length - 1
            : 0
          : (current + step + cycle.length) % cycle.length;
      cycle[next].focus();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      trapStack.splice(trapStack.indexOf(container), 1);
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, active]);
}
