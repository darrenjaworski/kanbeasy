import { useEffect, useRef, useState } from "react";
import { useBoard } from "../board/useBoard";
import { useTheme } from "../theme/useTheme";
import { useIsMobile } from "../hooks";
import { tc } from "../theme/classNames";
import { FilterIcon } from "./icons";
import { Popover } from "./shared/Popover";
import { commandPaletteShortcut } from "../utils/shortcutLabel";

type SearchInputProps = Readonly<{
  fullWidth?: boolean;
  /** Focus the field on mount (used when the mobile search row opens) */
  focusOnMount?: boolean;
}>;

export function SearchInput({
  fullWidth = false,
  focusOnMount = false,
}: SearchInputProps) {
  const {
    columns,
    searchQuery,
    setSearchQuery,
    matchingCardIds,
    selectedTypeIds,
    setSelectedTypeIds,
    clearTypeFilter,
    isFilterActive,
  } = useBoard();
  const { cardTypes } = useTheme();
  const [filterOpen, setFilterOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  const isMobile = useIsMobile();
  const placeholder = isMobile
    ? "Search cards"
    : `Search cards (${commandPaletteShortcut()} for commands)`;

  const hasCards = columns.some((c) => c.cards.length > 0);
  const showMatchCount =
    (searchQuery || isFilterActive) && matchingCardIds.size > 0;
  const filterDisabled = cardTypes.length === 0 || !hasCards;

  function getMatchCountPadding() {
    if (!showMatchCount) return "";
    if (matchingCardIds.size >= 100) return "pr-25";
    if (matchingCardIds.size >= 10) return "pr-23";
    if (matchingCardIds.size === 1) return "pr-18";
    return "pr-22";
  }
  const matchCountPadding = getMatchCountPadding();

  function toggleType(typeId: string) {
    const next = new Set(selectedTypeIds);
    if (next.has(typeId)) {
      next.delete(typeId);
    } else {
      next.add(typeId);
    }
    setSelectedTypeIds(next);
  }

  return (
    <div className={`relative flex-1 ${fullWidth ? "w-full" : "max-w-xs"}`}>
      <input
        id="search-cards"
        type="search"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        disabled={!hasCards}
        ref={inputRef}
        className={`w-full rounded-md border ${tc.border} ${tc.glass} pl-2.5 pr-6 ${matchCountPadding} py-1.5 text-xs ${tc.placeholder} focus:outline-hidden focus:ring-2 focus:ring-accent disabled:opacity-40`}
        aria-label="Search cards"
        data-testid="search-input"
      />

      {showMatchCount && (
        <div
          className={`pointer-events-none absolute right-7 top-1/2 -translate-y-1/2 text-xs ${tc.textFaint}`}
        >
          {matchingCardIds.size}{" "}
          {matchingCardIds.size === 1 ? "match" : "matches"}
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setFilterOpen((prev) => !prev)}
        disabled={filterDisabled}
        className={`absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 ${tc.bgHover} transition-colors disabled:opacity-40 disabled:pointer-events-none`}
        aria-label="Filter by card type"
        data-testid="card-type-filter-button"
      >
        <FilterIcon
          className={`size-3.5 ${isFilterActive ? "text-accent" : tc.textFaint}`}
        />
      </button>

      <Popover
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        anchorRef={buttonRef}
        align="end"
        data-testid="card-type-filter-popover"
        className={`min-w-48 p-2 ${tc.popover}`}
      >
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span className={`text-xs font-medium ${tc.textMuted}`}>
            Filter by type
          </span>
          {isFilterActive && (
            <button
              type="button"
              onClick={clearTypeFilter}
              className={`${tc.button} rounded-md px-1.5 py-0.5 text-xs`}
              data-testid="card-type-filter-clear"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-col gap-0.5 max-h-60 overflow-y-auto">
          {cardTypes.map((ct) => (
            <label
              key={ct.id}
              className={`flex items-center gap-2 rounded-md px-1.5 py-1 text-xs cursor-pointer ${tc.bgHover} transition-colors`}
              data-testid={`card-type-filter-option-${ct.id}`}
            >
              <input
                type="checkbox"
                checked={selectedTypeIds.has(ct.id)}
                onChange={() => toggleType(ct.id)}
                className="accent-accent size-3.5"
              />
              <span
                className="size-2.5 rounded-full shrink-0"
                style={{ backgroundColor: ct.color }}
              />
              <span className={tc.text}>{ct.label}</span>
            </label>
          ))}
        </div>
      </Popover>
    </div>
  );
}
