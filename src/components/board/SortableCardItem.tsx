import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
} from "react";
import type { Card, CardUpdates } from "../../board/types";
import { ROWS_FOR_DENSITY, type CardDensity } from "../../theme/types";
import { CardDragGrip, CardMenu } from "./CardControls";
import { tc } from "../../theme/classNames";
import { useInlineEdit, useIsMobile } from "../../hooks";
import { ChecklistProgress } from "../shared/ChecklistProgress";
import { DueDateBadge } from "../shared/DueDateBadge";
import { CardTypeBadge } from "../shared/CardTypeBadge";

type SortableCardItemProps = Readonly<{
  card: Card;
  onCopy: (cardId: string) => void;
  onArchive: (cardId: string) => void;
  onUpdate: (cardId: string, updates: CardUpdates) => void;
  onOpenDetail: (cardId: string) => void;
  canDrag?: boolean;
  density: CardDensity;
  columnId: string;
  index: number;
  isSearchMatch?: boolean;
  autoFocus?: boolean;
  onAutoFocused?: () => void;
}>;

function SortableCardItemImpl({
  card,
  onCopy,
  onArchive,
  onUpdate,
  onOpenDetail,
  canDrag = true,
  density,
  columnId,
  index,
  isSearchMatch = false,
  autoFocus = false,
  onAutoFocused,
}: SortableCardItemProps) {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: "card", columnId } });

  const style: CSSProperties = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition,
      zIndex: isDragging ? 5 : undefined,
    }),
    [transform, transition, isDragging],
  );

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cardValue = card.title || "New card";

  // Sync uncontrolled textarea when title changes externally (e.g. from modal).
  // Skipped while the user is editing this card so their keystrokes aren't overwritten.
  useEffect(() => {
    const el = textareaRef.current;
    if (el && document.activeElement !== el) {
      el.value = cardValue;
    }
  }, [cardValue]);

  // Stable per-card handlers: the parent passes a single callback reference for
  // the whole list, and each card binds its own id here without creating fresh
  // closures on every parent render (which would defeat memoization).
  const handleCopy = useCallback(() => onCopy(card.id), [onCopy, card.id]);
  const handleArchive = useCallback(
    () => onArchive(card.id),
    [onArchive, card.id],
  );
  const handleOpenDetail = useCallback(
    () => onOpenDetail(card.id),
    [onOpenDetail, card.id],
  );

  const revertCard = useCallback(() => {
    if (textareaRef.current) textareaRef.current.value = cardValue;
  }, [cardValue]);
  const saveCard = useCallback(
    (value: string) => onUpdate(card.id, { title: value }),
    [onUpdate, card.id],
  );
  const { onKeyDown: cardKeyDown, onBlur: cardBlur } = useInlineEdit({
    originalValue: card.title,
    onSave: saveCard,
    onRevert: revertCard,
    multiline: true,
  });

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      // New cards are added at the bottom of a column; bring them into view first
      textareaRef.current.scrollIntoView({ block: "nearest" });
      textareaRef.current.focus();
      textareaRef.current.select();
      onAutoFocused?.();
    }
  }, [autoFocus, onAutoFocused]);

  const isMobile = useIsMobile();
  const rowsForDensity = ROWS_FOR_DENSITY[density];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group/card relative rounded-md border p-2 text-sm ${
        isSearchMatch
          ? `border-accent ${tc.searchHighlight}`
          : `${tc.border} ${tc.glass}`
      } ${
        isDragging
          ? "backdrop-blur-xs supports-[backdrop-filter]:bg-white/40 supports-[backdrop-filter]:dark:bg-black/30"
          : ""
      }`}
      data-testid={`card-${index}`}
      data-search-highlight={isSearchMatch || undefined}
    >
      {/*
       * Desktop: a click anywhere on the card that isn't the title or a control
       * opens details. This cover sits under the header row and title, and the
       * type badge is the keyboard route, so the cover is out of the tab order.
       * A drag that ends over the card doesn't reach it: the click lands on
       * the card, not here.
       */}
      {!isMobile && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={handleOpenDetail}
          className="absolute inset-0 cursor-pointer rounded-md"
          data-testid={`card-open-area-${index}`}
        />
      )}
      {/* Header row: nothing here overlaps the title textarea below it */}
      <div className="relative z-10 flex items-center gap-1">
        {!isDragging && canDrag && !isMobile && (
          <CardDragGrip
            index={index}
            cardTitle={card.title}
            setActivatorNodeRef={setActivatorNodeRef}
            attributes={attributes}
            listeners={listeners}
          />
        )}
        <CardTypeBadge
          number={card.number}
          cardTypeId={card.cardTypeId}
          cardTypeColor={card.cardTypeColor}
          onClick={handleOpenDetail}
          buttonLabel={`Open details for ${card.title || "Untitled"}`}
        />
        <span className="flex-1" />
        {!isDragging && (
          <CardMenu
            index={index}
            cardTitle={card.title}
            isMobile={isMobile}
            onCopy={handleCopy}
            onArchive={handleArchive}
            onOpenDetail={handleOpenDetail}
          />
        )}
      </div>

      {isMobile ? (
        <button
          type="button"
          onClick={handleOpenDetail}
          className={`mt-1 w-full text-left text-sm ${tc.text} leading-snug`}
          data-testid={`card-content-${index}`}
        >
          {cardValue}
        </button>
      ) : (
        <textarea
          ref={textareaRef}
          id={`${columnId}-${card.id}-content`}
          aria-label="Card content"
          defaultValue={cardValue}
          className={`${tc.input} relative z-10 mt-1 w-full resize-none hover:resize-y focus:resize-y rounded-xs`}
          rows={rowsForDensity}
          style={density === "dynamic" ? { fieldSizing: "content" } : undefined}
          onKeyDown={cardKeyDown}
          onBlur={cardBlur}
          data-testid={`card-content-${index}`}
        />
      )}
      <div className="flex items-center gap-2 empty:hidden">
        <ChecklistProgress
          description={card.description}
          className="flex-1"
          showCount={false}
        />
        <DueDateBadge dueDate={card.dueDate} />
      </div>
    </div>
  );
}

// Memoized so that re-rendering the parent CardList (e.g. when a card is added
// or removed elsewhere) does not re-render untouched cards and their subtrees.
export const SortableCardItem = memo(SortableCardItemImpl);
