import { tc } from "../../theme/classNames";

type Props = Readonly<{
  number: number;
  cardTypeId: string | null;
  /** Snapshot of the card type color stored on the card at assignment time */
  cardTypeColor?: string;
  /** When set, the badge is a button, giving keyboard users a direct way to open the card */
  onClick?: () => void;
  /** Accessible name for the button form, e.g. "Open details for Plan the project" */
  buttonLabel?: string;
}>;

export function CardTypeBadge({
  number,
  cardTypeId,
  cardTypeColor,
  onClick,
  buttonLabel,
}: Props) {
  // Card data is static — always use the snapshot stored on the card, not current config
  const displayLabel = cardTypeId ? `${cardTypeId}-${number}` : `#${number}`;

  const className = cardTypeColor
    ? "inline-block text-xs font-mono font-medium tabular-nums rounded-sm px-1 select-none"
    : `text-xs tabular-nums font-mono ${tc.textFaint} select-none`;
  const style = cardTypeColor
    ? { backgroundColor: `${cardTypeColor}20`, color: cardTypeColor }
    : undefined;

  if (!onClick) {
    return (
      <span className={className} style={style}>
        {displayLabel}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={buttonLabel}
      className={`${className} cursor-pointer ${tc.focusRing}`}
      style={style}
    >
      {displayLabel}
    </button>
  );
}
