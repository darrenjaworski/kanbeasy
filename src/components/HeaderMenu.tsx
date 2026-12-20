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

type HeaderMenuProps = Readonly<{
  archiveCount: number;
  onOpenModal: (modal: "analytics" | "archive") => void;
}>;

const menuItemClass = `flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm ${tc.text} ${tc.textHover} ${tc.bgHover} transition-colors ${tc.focusRing}`;

export function HeaderMenu({ archiveCount, onOpenModal }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    if (open) itemRefs.current[0]?.focus();
  }, [open]);

  const close = () => setOpen(false);

  // Keep a live list of the mounted menu items so arrow keys work whether or
  // not the Archive entry is rendered.
  const registerItem = (el: HTMLButtonElement | null) => {
    if (el) {
      if (!itemRefs.current.includes(el)) itemRefs.current.push(el);
    } else {
      itemRefs.current = itemRefs.current.filter((item) => item !== el);
    }
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current.filter(
      (el): el is HTMLButtonElement => el !== null,
    );
    if (items.length === 0) return;

    const index = items.indexOf(document.activeElement as HTMLButtonElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        items[(index + 1) % items.length].focus();
        break;
      case "ArrowUp":
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
        break;
      case "Home":
        event.preventDefault();
        items[0].focus();
        break;
      case "End":
        event.preventDefault();
        items[items.length - 1].focus();
        break;
      case "Tab":
        close();
        break;
      default:
        break;
    }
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
          role="menu"
          aria-label="More"
          tabIndex={-1}
          className={`min-w-48 rounded-lg border p-1 ${tc.glass} ${tc.border}`}
          onKeyDown={handleMenuKeyDown}
        >
          <button
            ref={registerItem}
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              onOpenModal("analytics");
            }}
            className={menuItemClass}
          >
            <AnalyticsIcon className="size-4" />
            Analytics
          </button>

          {archiveCount > 0 && (
            <button
              ref={registerItem}
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                onOpenModal("archive");
              }}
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
