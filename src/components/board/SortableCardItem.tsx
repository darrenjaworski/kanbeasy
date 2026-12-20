import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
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

  // Where the pointer went down, so a drag that ends over the card isn't a click.
  // Matches the drag sensor's 5px activation distance.
  const pressRef = useRef<{ x: number; y: number } | null>(null);
  const handleCardPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pressRef.current = { x: e.clientX, y: e.clientY };
  };
  const handleCardClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    pressRef.current = null;
    // Controls and the title keep their own behaviour
    const target = e.target as HTMLElement;
    if (target.closest("textarea, button, input, a, [role='menu']")) return;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5) {
      return;
    }
    handleOpenDetail();
  };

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

  // Desktop: clicking the card opens details. Mobile's content is already a button.
  return (
    // Pointer shortcut only: keyboard users open details from the type badge button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <div
      ref={setNodeRef}
      style={style}
      onPointerDown={isMobile ? undefined : handleCardPointerDown}
      onClick={isMobile ? undefined : handleCardClick}
      className={`group/card relative rounded-md border p-2 text-sm ${
        isMobile ? "" : "cursor-pointer"
      } ${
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
      {/* Header row: nothing here overlaps the title textarea below it */}
      <div className="flex items-center gap-1">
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
          className={`${tc.input} mt-1 w-full resize-none hover:resize-y focus:resize-y rounded-xs`}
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
