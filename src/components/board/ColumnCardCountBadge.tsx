import { tc } from "../../theme/classNames";
import { getBadgeHeat } from "./badgeHeat";

type Props = Readonly<{
  cardCount: number;
  index?: number;
  columnCount?: number;
}>;

/** Card count shown in the column header. Sits inline, so it never moves. */
export function ColumnCardCountBadge({ cardCount, index, columnCount }: Props) {
  const heat = getBadgeHeat(cardCount, index, columnCount);
  return (
    <span
      className={`inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full border ${tc.border} ${heat ? "" : tc.glassSubtle} px-2.5 text-sm ${heat?.bold ? "font-bold" : "font-medium"} ${heat ? tc.text : tc.textFaint}`}
      style={
        heat
          ? {
              backgroundColor: `color-mix(in srgb, var(--color-accent) ${heat.accentPercent}%, transparent)`,
            }
          : undefined
      }
      aria-label={`${cardCount} card${cardCount === 1 ? "" : "s"}`}
      data-heat-level={heat ? (heat.bold ? "high" : "medium") : undefined}
    >
      {cardCount}
    </span>
  );
}
