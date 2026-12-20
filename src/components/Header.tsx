import { useEffect, useRef, useState } from "react";

import { SettingsModal } from "./settings/SettingsModal";
import { AnalyticsModal } from "./analytics/AnalyticsModal";
import { ArchiveModal } from "./archive/ArchiveModal";
import {
  SettingsGearIcon,
  AnalyticsIcon,
  ArchiveIcon,
  MenuIcon,
  CloseIcon,
  SearchIcon,
} from "./icons";
import { SearchInput } from "./SearchInput";
import { ViewToggle } from "./ViewToggle";
import { HeaderMenu } from "./HeaderMenu";
import { useBoard } from "../board/useBoard";
import { layout, tc } from "../theme/classNames";

export type ActiveModal = "settings" | "analytics" | "archive" | null;

type HeaderProps = Readonly<{
  activeModal: ActiveModal;
  onOpenModal: (modal: Exclude<ActiveModal, null>) => void;
  onCloseModal: () => void;
}>;

export function Header({
  activeModal,
  onOpenModal,
  onCloseModal,
}: HeaderProps) {
  const { archive, setSearchQuery } = useBoard();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  // Set by Cancel so focus can go back to the search button once it remounts
  const restoreSearchFocus = useRef(false);

  useEffect(() => {
    if (!mobileSearchOpen && restoreSearchFocus.current) {
      restoreSearchFocus.current = false;
      searchButtonRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const openMobileSearch = () => {
    setMenuOpen(false);
    setMobileSearchOpen(true);
  };

  // Cancel clears the query and collapses the row, so no filter outlives it
  const closeMobileSearch = () => {
    restoreSearchFocus.current = true;
    setSearchQuery("");
    setMobileSearchOpen(false);
  };

  const hasArchive = archive.length > 0;

  return (
    <>
      {/*
       * Sticky wrapper is the positioning parent for the mobile overlay menu.
       * The menu panel must be a sibling of <header> — not a child — so its
       * backdrop-filter is not trapped inside the header's compositing layer
       * (created by the header's own backdrop-blur).
       */}
      <div className="sticky top-0 z-10 relative">
        <header
          className={`border-b ${tc.borderSubtle} bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/60`}
        >
          <div className={`${layout.page} py-3 flex items-center gap-3`}>
            <h1
              className={`text-lg font-semibold tracking-tight shrink-0 ${
                // On mobile, the title makes room for the search row
                mobileSearchOpen ? "hidden sm:block" : ""
              }`}
              aria-level={1}
              data-testid="header-title"
            >
              Kanbeasy
            </h1>

            {/* Desktop: search + view toggle inline */}
            <div className="hidden sm:flex flex-1 items-center gap-3">
              <SearchInput />
              <ViewToggle />
            </div>

            {/* Desktop: occasional destinations live in the "⋯" menu */}
            <div className="hidden sm:flex ml-auto items-center gap-1">
              <HeaderMenu
                archiveCount={archive.length}
                onOpenModal={onOpenModal}
              />
              <button
                type="button"
                className={`${tc.button} rounded-md p-1.5 px-2.5 inline-flex items-center gap-1.5 justify-center`}
                aria-label="Open settings"
                onClick={() => onOpenModal("settings")}
              >
                <SettingsGearIcon className="size-4" />
                <span className="text-xs font-medium">Settings</span>
              </button>
            </div>

            {/* Mobile: search and menu. While searching, the field takes this space. */}
            {mobileSearchOpen ? (
              <div
                className="sm:hidden flex flex-1 min-w-0 items-center gap-2"
                data-testid="mobile-search-row"
              >
                <SearchInput fullWidth focusOnMount />
                <button
                  type="button"
                  className={`${tc.button} shrink-0 h-11 rounded-md px-3 text-sm`}
                  onClick={closeMobileSearch}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="sm:hidden ml-auto flex items-center gap-1">
                <button
                  ref={searchButtonRef}
                  type="button"
                  className={`${tc.button} size-11 rounded-md inline-flex items-center justify-center`}
                  aria-label="Search cards"
                  onClick={openMobileSearch}
                >
                  <SearchIcon className="size-5" />
                </button>
                <button
                  type="button"
                  className={`${tc.button} size-11 rounded-md inline-flex items-center justify-center`}
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu"
                  onClick={() => setMenuOpen((prev) => !prev)}
                >
                  {menuOpen ? (
                    <CloseIcon className="size-4" />
                  ) : (
                    <MenuIcon className="size-4" />
                  )}
                </button>
              </div>
            )}
          </div>
        </header>

        {/*
         * Mobile overlay menu — sibling of <header> so backdrop-blur-2xl
         * can sample the board content directly, unobstructed by the
         * header's own compositing layer.
         */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className={`sm:hidden absolute top-full left-0 right-0 border-b ${tc.borderSubtle} shadow-xl`}
          >
            {/* Frosted glass background layer */}
            <div className="absolute inset-0 bg-surface/80 backdrop-blur-2xl" />
            {/* Content above the blur layer */}
            <div className="relative z-10 px-4 pt-3 pb-4 flex flex-col gap-3">
              <ViewToggle mobile />
              <div
                className={`grid gap-2 pt-1 ${hasArchive ? "grid-cols-3" : "grid-cols-2"}`}
              >
                <button
                  type="button"
                  className={`${tc.button} rounded-lg py-2.5 flex flex-col items-center gap-1`}
                  aria-label="Open analytics"
                  onClick={() => {
                    onOpenModal("analytics");
                    setMenuOpen(false);
                  }}
                >
                  <AnalyticsIcon className="size-5" />
                  <span className="text-xs font-medium">Analytics</span>
                </button>
                {hasArchive && (
                  <button
                    type="button"
                    className={`${tc.button} rounded-lg py-2.5 flex flex-col items-center gap-1`}
                    aria-label="Open archive"
                    onClick={() => {
                      onOpenModal("archive");
                      setMenuOpen(false);
                    }}
                    data-testid="archive-button"
                  >
                    <ArchiveIcon className="size-5" />
                    <span className="text-xs font-medium">Archive</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`${tc.button} rounded-lg py-2.5 flex flex-col items-center gap-1`}
                  aria-label="Open settings"
                  onClick={() => {
                    onOpenModal("settings");
                    setMenuOpen(false);
                  }}
                >
                  <SettingsGearIcon className="size-5" />
                  <span className="text-xs font-medium">Settings</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Click-away backdrop — z-[9] sits below the sticky wrapper (z-10) */}
      {menuOpen && (
        <div
          className="sm:hidden fixed inset-0 z-[9]"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <AnalyticsModal
        open={activeModal === "analytics"}
        onClose={onCloseModal}
      />
      <ArchiveModal open={activeModal === "archive"} onClose={onCloseModal} />
      <SettingsModal open={activeModal === "settings"} onClose={onCloseModal} />
    </>
  );
}
