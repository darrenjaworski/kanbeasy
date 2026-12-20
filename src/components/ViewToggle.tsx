import { useTheme } from "../theme/useTheme";
import { BoardViewIcon, CalendarIcon, ListViewIcon } from "./icons";
import { tc } from "../theme/classNames";
import type { ViewMode } from "../theme/types";

const modes: readonly {
  mode: ViewMode;
  label: string;
  shortLabel: string;
  Icon: typeof BoardViewIcon;
}[] = [
  {
    mode: "board",
    label: "Board view",
    shortLabel: "Board",
    Icon: BoardViewIcon,
  },
  { mode: "list", label: "List view", shortLabel: "List", Icon: ListViewIcon },
  {
    mode: "calendar",
    label: "Calendar view",
    shortLabel: "Calendar",
    Icon: CalendarIcon,
  },
];

export function ViewToggle({ mobile = false }: { mobile?: boolean }) {
  const { viewMode, setViewMode } = useTheme();

  if (mobile) {
    return (
      <div
        className={`grid grid-cols-3 w-full overflow-hidden rounded-lg border ${tc.border} ${tc.glass}`}
        role="radiogroup"
        aria-label="View mode"
      >
        {modes.map(({ mode, label, shortLabel, Icon }) => {
          const active = viewMode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={label}
              className={`py-2.5 flex flex-col items-center gap-1 transition-colors ${tc.focusRing} ${tc.text} ${tc.textHover} ${active ? tc.pressed : tc.bgHover} border-r last:border-r-0 ${tc.border}`}
              onClick={() => setViewMode(mode)}
            >
              <Icon className="size-5" />
              <span className="text-xs font-medium">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`${tc.buttonGroup} rounded-md`}
      role="radiogroup"
      aria-label="View mode"
    >
      {modes.map(({ mode, label, shortLabel, Icon }) => {
        const active = viewMode === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            className={`p-1.5 px-2.5 inline-flex items-center gap-1.5 transition-colors ${tc.focusRing} ${active ? tc.pressed : tc.bgHover}`}
            onClick={() => setViewMode(mode)}
          >
            <Icon className="size-4" />
            <span className="text-xs font-medium">{shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
