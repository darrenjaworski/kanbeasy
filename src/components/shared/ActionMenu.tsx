import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { MoreIcon } from "../icons";
import { tc } from "../../theme/classNames";
import { useIsMobile } from "../../hooks";
import { Popover } from "./Popover";

export type ActionMenuItem = Readonly<{
  label: string;
  onSelect: () => void;
  danger?: boolean;
  "data-testid"?: string;
}>;

export type ActionMenuProps = Readonly<{
  /** Accessible name for the trigger, e.g. "Card actions for Plan the project" */
  label: string;
  items: ActionMenuItem[];
  className?: string;
  "data-testid"?: string;
}>;

/**
 * A "⋯" button that opens a menu of actions. The menu is a `Popover`, so it
 * closes on Escape or an outside press. Arrow, Home and End keys move between
 * items; choosing one closes the menu and runs its action.
 */
export function ActionMenu({
  label,
  items,
  className = "",
  "data-testid": testId,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const getItems = () =>
    Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );

  // Focus the first item when the menu opens, so keyboard users can act at once
  useLayoutEffect(() => {
    if (open) getItems()[0]?.focus();
  }, [open]);

  const choose = (item: ActionMenuItem) => {
    // Park focus on the trigger before the menu unmounts. An action that moves
    // focus itself (such as Rename) runs after this and wins.
    triggerRef.current?.focus();
    setOpen(false);
    item.onSelect();
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    const menuItems = getItems();
    if (menuItems.length === 0) return;
    const index = menuItems.indexOf(document.activeElement as HTMLElement);
    const targets: Record<string, number> = {
      ArrowDown: (index + 1) % menuItems.length,
      ArrowUp: (index - 1 + menuItems.length) % menuItems.length,
      Home: 0,
      End: menuItems.length - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    menuItems[targets[event.key]].focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${tc.iconButton} rounded-full ${
          isMobile ? "size-11" : "size-6"
        } ${className}`}
        data-testid={testId}
      >
        <MoreIcon className="size-4" />
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        align="end"
      >
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className={`min-w-40 p-1 ${tc.popover}`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => choose(item)}
              className={`block w-full rounded-md px-3 py-1.5 text-left text-sm ${tc.bgHover} ${
                item.danger ? tc.error : tc.text
              } ${tc.focusRing}`}
              data-testid={item["data-testid"]}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Popover>
    </>
  );
}
