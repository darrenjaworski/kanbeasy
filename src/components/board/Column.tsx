import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Card, CardUpdates } from "../../board/types";
import { useTheme } from "../../theme/useTheme";
import { useColumnResize } from "./useColumnResize";
import { useBoard } from "../../board/useBoard";
import { useClipboard } from "../../board/useClipboard";
import { useUndoToast } from "../../board/useUndoToast";
import { DragIndicatorIcon } from "../icons";
import { CardList } from "./CardList";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { Tooltip } from "../shared/Tooltip";
import { tc } from "../../theme/classNames";
import { useIsMobile } from "../../hooks";
import { ColumnCardCountBadge } from "./ColumnCardCountBadge";
import { ColumnTitleEdit, type ColumnTitleEditHandle } from "./ColumnTitleEdit";
import { ActionMenu } from "../shared/ActionMenu";
import { ColumnResizeHandle } from "./ColumnResizeHandle";

type Props = Readonly<{
  id: string;
  title: string;
  cards: Card[];
  canDrag?: boolean;
  overlayMode?: boolean;
  isDragging?: boolean;
  index?: number;
  columnCount?: number;
  onOpenDetail?: (cardId: string) => void;
  /** Mobile: expand to full available width instead of fixed w-80 */
  fullWidth?: boolean;
  dragHandleRef?: (el: HTMLButtonElement | null) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
}>;

export function Column({
  id,
  title,
  cards,
  canDrag = true,
  overlayMode = false,
  isDragging = false,
  index,
  columnCount,
  onOpenDetail,
  fullWidth = false,
  dragHandleRef,
  dragHandleProps,
}: Props) {
  const { width, onResizeMouseDown, stepWidth } = useColumnResize();
  const { addCard, removeColumn, archiveCard, updateCard } = useBoard();
  const { copiedCard, copyCard, pasteCard } = useClipboard();
  const { showUndo } = useUndoToast();
  const {
    cardDensity,
    columnResizingEnabled,
    deleteColumnWarningEnabled,
    defaultCardTypeId,
    cardTypes,
  } = useTheme();
  const isMobile = useIsMobile();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const titleRef = useRef<ColumnTitleEditHandle>(null);
  const [autoFocusCardId, setAutoFocusCardId] = useState<string | null>(null);

  // Keep a ref to the latest cards so onCopy can look one up without depending
  // on `cards` — that would change identity on every add/remove and re-render
  // the whole list. The handlers below stay referentially stable so the
  // memoized cards skip re-rendering when only the Column re-renders.
  // Sync in an effect, never during render: React may render without committing,
  // and the ref must not observe a value the committed render didn't have.
  const cardsRef = useRef(cards);
  useEffect(() => {
    cardsRef.current = cards;
  }, [cards]);

  const handleCopy = useCallback(
    (cardId: string) => {
      const card = cardsRef.current.find((c) => c.id === cardId);
      if (card)
        copyCard({
          title: card.title,
          description: card.description,
          cardTypeId: card.cardTypeId,
          cardTypeLabel: card.cardTypeLabel,
          cardTypeColor: card.cardTypeColor,
          dueDate: card.dueDate,
        });
    },
    [copyCard],
  );
  const handleArchive = useCallback(
    (cardId: string) => {
      archiveCard(id, cardId);
      showUndo("Card archived");
    },
    [archiveCard, id, showUndo],
  );
  const handleRemoveColumn = useCallback(() => {
    const hasCards = cardsRef.current.length > 0;
    removeColumn(id);
    showUndo(
      hasCards ? "Column removed. Its cards were archived." : "Column removed",
    );
  }, [id, removeColumn, showUndo]);
  const handleUpdate = useCallback(
    (cardId: string, updates: CardUpdates) => updateCard(id, cardId, updates),
    [updateCard, id],
  );
  const handleAutoFocused = useCallback(() => setAutoFocusCardId(null), []);
  const handleOpenDetail = useMemo(
    () => onOpenDetail ?? (() => {}),
    [onOpenDetail],
  );

  return (
    <section
      data-column-id={id}
      aria-label={title || "column"}
      className={
        `group relative rounded-lg border ${tc.border} p-3` +
        (fullWidth ? " w-full" : columnResizingEnabled ? "" : " w-80") +
        (overlayMode ? ` ${tc.glass} backdrop-blur-md` : " bg-surface")
      }
      style={!fullWidth && columnResizingEnabled ? { width } : undefined}
      data-testid={`column-${index}`}
    >
      {/* Header: grip · title · count · menu. Nothing floats over the title. */}
      <div className="mb-3 flex items-center gap-2">
        {canDrag && (
          <Tooltip
            content="Drag to reorder"
            disabled={isDragging || overlayMode}
          >
            <button
              type="button"
              ref={dragHandleRef}
              aria-label={`Drag column ${title || "column"}`}
              {...dragHandleProps}
              className={`${tc.iconButton} h-8 w-6 shrink-0 rounded-sm hover:cursor-grab active:cursor-grabbing ${
                isMobile
                  ? ""
                  : "opacity-40 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              }`}
              data-testid={`drag-column-button-${index}`}
            >
              <DragIndicatorIcon className="size-5" />
            </button>
          </Tooltip>
        )}

        <ColumnTitleEdit ref={titleRef} id={id} title={title} index={index} />

        <ColumnCardCountBadge
          cardCount={cards.length}
          index={index}
          columnCount={columnCount}
        />

        <ActionMenu
          label={`Column actions for ${title || "column"}`}
          data-testid={`column-menu-${index}`}
          className={
            isMobile
              ? ""
              : "opacity-60 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          }
          items={[
            {
              label: "Rename column",
              onSelect: () => titleRef.current?.focus(),
              "data-testid": `rename-column-button-${index}`,
            },
            {
              label: "Remove column",
              danger: true,
              onSelect: () =>
                deleteColumnWarningEnabled && cards.length > 0
                  ? setShowDeleteConfirm(true)
                  : handleRemoveColumn(),
              "data-testid": `delete-column-button-${index}`,
            },
          ]}
        />
      </div>

      <CardList
        cards={cards}
        onCopy={handleCopy}
        onArchive={handleArchive}
        onUpdate={handleUpdate}
        onOpenDetail={handleOpenDetail}
        density={cardDensity}
        columnId={id}
        autoFocusCardId={autoFocusCardId}
        onAutoFocused={handleAutoFocused}
      />

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          className={`flex-1 rounded-md border border-dashed ${tc.border} px-3 py-1.5 text-sm ${tc.textFaint} ${tc.textHover} ${tc.bgHover} transition-colors ${tc.focusRing}`}
          onClick={(e) => {
            const defaultType = defaultCardTypeId
              ? cardTypes.find((t) => t.id === defaultCardTypeId)
              : undefined;
            const cardId = addCard(
              id,
              "New card",
              defaultCardTypeId,
              defaultType?.label,
              defaultType?.color,
            );
            setAutoFocusCardId(cardId);
            e.currentTarget.blur();
          }}
          aria-label={`Add card to ${title || "column"}`}
          data-testid={`add-card-button-${index}`}
        >
          + Add card
        </button>
        {copiedCard && (
          <Tooltip content={`Paste "${copiedCard.title || "Untitled"}"`}>
            <button
              type="button"
              className={`rounded-md px-2.5 py-1.5 text-sm ${tc.textFaint} ${tc.textHover} ${tc.bgHover} transition-colors ${tc.focusRing}`}
              onClick={(e) => {
                const cardId = pasteCard(id);
                if (cardId) setAutoFocusCardId(cardId);
                e.currentTarget.blur();
              }}
              aria-label={`Paste card to ${title || "column"}`}
              data-testid={`paste-card-button-${index}`}
            >
              Paste
            </button>
          </Tooltip>
        )}
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          setShowDeleteConfirm(false);
          handleRemoveColumn();
        }}
        title="Remove column?"
        confirmLabel="Remove"
        message={`This column has ${cards.length} card${cards.length === 1 ? "" : "s"}. Its cards will be archived and can be restored later.`}
      />

      {columnResizingEnabled && !fullWidth && (
        <ColumnResizeHandle
          onMouseDown={onResizeMouseDown}
          stepWidth={stepWidth}
          index={index}
        />
      )}
    </section>
  );
}
