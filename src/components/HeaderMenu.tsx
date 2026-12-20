import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Popover } from "./shared/Popover";
import { Tooltip } from "./shared/Tooltip";
import { MoreIcon, AnalyticsIcon, ArchiveIcon } from "./icons";
import { tc } from "../theme/classNames";

type MenuModal = "analytics" | "archive";

type HeaderMenuProps = Readonly<{
  archiveCount: number;
  onOpenModal: (modal: MenuModal) => void;
}>;

const menuItemClass = `flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm ${tc.text} ${tc.textHover} ${tc.bgHover} transition-colors ${tc.focusRing}`;

export function HeaderMenu({ archiveCount, onOpenModal }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Read the items from the DOM so the list always matches what's rendered
  // (Archive comes and goes with the archive count).
  const getItems = () =>
    Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );

  useLayoutEffect(() => {
    if (open) getItems()[0]?.focus();
  }, [open]);

  const close = () => setOpen(false);

  const choose = (modal: MenuModal) => {
    // Park focus on the trigger before the menu unmounts, so the modal's
    // focus trap restores it there when the modal closes.
    triggerRef.current?.focus();
    close();
    onOpenModal(modal);
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      // Leave the menu from where it was opened, not from the end of <body>
      // where the popover is portalled.
      event.preventDefault();
      close();
      triggerRef.current?.focus();
      return;
    }

    const items = getItems();
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    const targets: Record<string, number> = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    items[targets[event.key]].focus();
  };

  return (
    <>
      <Tooltip content="More">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="More"
          aria-haspopup="menu"
          aria-expanded={open}
          className={`${tc.button} rounded-md p-1.5`}
        >
          <MoreIcon className="size-4" />
        </button>
      </Tooltip>

      <Popover
        open={open}
        onClose={close}
        anchorRef={triggerRef}
        align="end"
        data-testid="header-menu-popover"
      >
        <div
          ref={menuRef}
          role="menu"
          aria-label="More"
          tabIndex={-1}
          className={`min-w-48 rounded-lg border p-1 ${tc.glass} ${tc.border}`}
          onKeyDown={handleMenuKeyDown}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => choose("analytics")}
            className={menuItemClass}
          >
            <AnalyticsIcon className="size-4" />
            Analytics
          </button>

          {archiveCount > 0 && (
            <button
              type="button"
              role="menuitem"
              onClick={() => choose("archive")}
              className={menuItemClass}
            >
              <ArchiveIcon className="size-4" />
              Archive ({archiveCount})
            </button>
          )}
        </div>
      </Popover>
    </>
  );
}
