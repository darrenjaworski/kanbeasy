import { useTheme } from "../../theme/useTheme";
import { themes } from "../../theme/themes";
import type { CardDensity, ThemePreference } from "../../theme/types";
import { tc } from "../../theme/classNames";
import {
  DensitySmallIcon,
  DensityMediumIcon,
  DensityLargeIcon,
  DensityDynamicIcon,
} from "../icons";
import { Tooltip } from "../shared/Tooltip";
import { useState, type ComponentType } from "react";

const lightThemes = themes.filter((t) => t.mode === "light");
const darkThemes = themes.filter((t) => t.mode === "dark");

function themesForMode(mode: "light" | "dark") {
  return mode === "light" ? lightThemes : darkThemes;
}

/** Themes shown before "More themes" is expanded */
const COLLAPSED_THEME_COUNT = 3;

/**
 * The collapsed grid shows the first few themes of the mode, plus the active
 * theme when it is further down the list so the selection is always visible.
 */
function getVisibleThemes(
  modeThemes: typeof themes,
  activeId: string,
  expanded: boolean,
) {
  if (expanded) return modeThemes;
  const visible = modeThemes.slice(0, COLLAPSED_THEME_COUNT);
  const active = modeThemes.find((t) => t.id === activeId);
  return active && !visible.includes(active) ? [...visible, active] : visible;
}

const DENSITY_OPTIONS: {
  value: CardDensity;
  label: string;
  Icon: ComponentType;
}[] = [
  { value: "small", label: "Compact", Icon: DensitySmallIcon },
  { value: "medium", label: "Comfortable", Icon: DensityMediumIcon },
  { value: "large", label: "Spacious", Icon: DensityLargeIcon },
  { value: "dynamic", label: "Dynamic", Icon: DensityDynamicIcon },
];

const MODE_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
  { value: "dark", label: "Dark" },
];

export function ThemeSection() {
  const {
    themeId,
    setThemeId,
    themeMode,
    themePreference,
    setThemePreference,
    cardDensity,
    setCardDensity,
  } = useTheme();

  const handleModeSwitch = (pref: ThemePreference) => {
    if (pref === themePreference) return;
    setThemePreference(pref);
  };

  const [themesExpanded, setThemesExpanded] = useState(false);
  const modeThemes = themesForMode(themeMode);
  const visibleThemes = getVisibleThemes(modeThemes, themeId, themesExpanded);
  const hiddenCount = modeThemes.length - visibleThemes.length;

  return (
    <fieldset className="border-0 p-0 m-0 space-y-3 text-sm font-medium">
      <legend className="sr-only">Theme</legend>
      <div
        className={`flex w-full rounded-full mt-1 overflow-hidden border ${tc.border} ${tc.glass}`}
      >
        {MODE_OPTIONS.map((opt, i) => (
          <span key={opt.value} className="contents">
            {i > 0 && (
              <span
                aria-hidden
                className={`${tc.separator} self-stretch w-px`}
              />
            )}
            <button
              type="button"
              onClick={() => handleModeSwitch(opt.value)}
              aria-pressed={themePreference === opt.value}
              className={`flex-1 px-3 py-1.5 text-sm text-center transition-colors ${tc.focusRing} ${
                themePreference === opt.value
                  ? `${tc.pressed} ${tc.text}`
                  : `${tc.textFaint} ${tc.textHover}`
              }`}
            >
              {opt.label}
            </button>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {visibleThemes.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setThemeId(t.id)}
            aria-pressed={themeId === t.id}
            aria-label={`${t.name} theme`}
            className={`flex-1 rounded-lg border-2 py-3 text-xs font-medium transition-all ${tc.focusRing} focus-visible:ring-offset-2 ${
              themeId === t.id
                ? "border-accent ring-2 ring-accent/30"
                : `${tc.border} ${tc.borderHover}`
            }`}
            style={{ backgroundColor: t.colors.bg, color: t.colors.text }}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: t.colors.accent }}
              />
              <span>{t.name}</span>
            </div>
          </button>
        ))}
      </div>
      {modeThemes.length > COLLAPSED_THEME_COUNT && (
        <button
          type="button"
          onClick={() => setThemesExpanded((expanded) => !expanded)}
          className={`text-xs font-normal ${tc.textFaint} ${tc.textHover} underline-offset-2 hover:underline ${tc.focusRing}`}
        >
          {themesExpanded
            ? "Show fewer themes"
            : `More themes (${hiddenCount})`}
        </button>
      )}
      <fieldset className="flex items-center justify-between gap-3 border-0 p-0 m-0">
        <legend className="sr-only">Card density</legend>
        <span aria-hidden>
          Card density
          <span className="block text-xs font-normal opacity-60">
            Control how much detail cards show on the board
          </span>
        </span>
        <div className={`${tc.buttonGroup} rounded-full`}>
          {DENSITY_OPTIONS.map(({ value, label, Icon }, i) => (
            <span key={value} className="contents">
              {i > 0 && (
                <span
                  aria-hidden
                  className={`${tc.separator} self-stretch w-px`}
                />
              )}
              <Tooltip content={label}>
                <button
                  type="button"
                  onClick={() => setCardDensity(value)}
                  aria-label={label}
                  aria-pressed={cardDensity === value}
                  className={`h-9 w-9 ${tc.iconButton} ${
                    cardDensity === value ? tc.pressed : ""
                  }`}
                >
                  <Icon />
                </button>
              </Tooltip>
            </span>
          ))}
        </div>
      </fieldset>
    </fieldset>
  );
}
