import { CardDragIcon } from "../icons";
import type { HTMLAttributes } from "react";
import { asDOMAttributes } from "../../utils/dnd";
import { Tooltip } from "../shared/Tooltip";
import { ActionMenu } from "../shared/ActionMenu";
import { tc } from "../../theme/classNames";

/** Drag handle shown at the card's top-left. Hover and focus reveal it on desktop. */
export function CardDragGrip({
  cardTitle,
  index,
  setActivatorNodeRef,
  attributes,
  listeners,
}: Readonly<{
  cardTitle: string;
  index: number;
  setActivatorNodeRef: (node: HTMLElement | null) => void;
  attributes: HTMLAttributes<HTMLButtonElement>;
  listeners?: Record<string, unknown>;
}>) {
  return (
    <Tooltip content="Drag to reorder">
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...asDOMAttributes<HTMLButtonElement>(attributes, listeners)}
        aria-label={`Drag card ${cardTitle || "Untitled"}`}
        className={`${tc.iconButton} h-6 w-5 rounded-sm opacity-40 transition-opacity group-hover/card:opacity-100 group-focus-within/card:opacity-100 hover:cursor-grab active:cursor-grabbing`}
        data-testid={`card-drag-${index}`}
      >
        <CardDragIcon className="size-4" />
      </button>
    </Tooltip>
  );
}

/** Always-visible "⋯" menu at the card's top-right, holding the card's actions. */
export function CardMenu({
  cardTitle,
  index,
  isMobile,
  onOpenDetail,
  onCopy,
  onArchive,
}: Readonly<{
  cardTitle: string;
  index: number;
  isMobile: boolean;
  onOpenDetail: () => void;
  onCopy: () => void;
  onArchive: () => void;
}>) {
  return (
    <ActionMenu
      label={`Card actions for ${cardTitle || "Untitled"}`}
      data-testid={`card-menu-${index}`}
      className={
        isMobile
          ? ""
          : "opacity-60 transition-opacity group-hover/card:opacity-100 group-focus-within/card:opacity-100"
      }
      items={[
        {
          label: "Open details",
          onSelect: onOpenDetail,
          "data-testid": `card-detail-${index}`,
        },
        {
          label: "Copy card",
          onSelect: onCopy,
          "data-testid": `card-copy-${index}`,
        },
        {
          label: "Archive card",
          onSelect: onArchive,
          danger: true,
          "data-testid": `card-archive-${index}`,
        },
      ]}
    />
  );
}
