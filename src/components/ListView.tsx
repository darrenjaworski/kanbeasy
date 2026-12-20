import { useMemo, useState } from "react";
import { useBoard } from "../board/useBoard";
import { useTheme } from "../theme/useTheme";
import { tc } from "../theme/classNames";
import { useIsMobile } from "../hooks";

import { CardTypeBadge } from "./shared/CardTypeBadge";
import { CardDetailModal } from "./board/CardDetailModal";
import { formatDate } from "../utils/formatDate";
import { findCardWithColumn } from "../board/dragUtils";

type SortKey = "number" | "title" | "dueDate" | "column" | "created";
type SortDir = "asc" | "desc";
type SortState = { key: SortKey; dir: SortDir };

interface CardRow {
  id: string;
  number: number;
  title: string;
  cardTypeId: string | null;
  cardTypeLabel?: string;
  cardTypeColor?: string;
  dueDate: string | null;
  columnTitle: string;
  columnIndex: number;
  createdAt: number;
}

interface ListProps {
  rows: CardRow[];
  matchingCardIds: Set<string>;
  hasSearch: boolean;
  onSelect: (id: string) => void;
}

interface ListHeaderProps {
  sort: SortState | null;
  onCycleSort: (key: SortKey) => void;
}

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "number", label: "#" },
  { key: "title", label: "Title" },
  { key: "dueDate", label: "Due date" },
  { key: "column", label: "Column" },
  { key: "created", label: "Created" },
];

function compareRows(
  a: CardRow,
  b: CardRow,
  key: SortKey,
  dir: SortDir,
): number {
  let value: number;
  switch (key) {
    case "number":
      value = a.number - b.number;
      break;
    case "title":
      value = a.title.localeCompare(b.title, undefined, {
        sensitivity: "base",
      });
      break;
    case "dueDate": {
      // Undated cards sort last in both directions.
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const cmp = a.dueDate.localeCompare(b.dueDate);
      return dir === "asc" ? cmp : -cmp;
    }
    case "column":
      value = a.columnIndex - b.columnIndex;
      break;
    case "created":
      value = a.createdAt - b.createdAt;
      break;
  }
  return dir === "asc" ? value : -value;
}

function SortHeader({
  label,
  sort,
  onCycleSort,
  sortKey,
}: ListHeaderProps & { label: string; sortKey: SortKey }) {
  const activeSort = sort?.key === sortKey ? sort : null;
  return (
    <th
      scope="col"
      aria-sort={
        activeSort
          ? activeSort.dir === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={`text-left px-3 py-2 font-medium ${tc.textMuted}`}
    >
      <button
        type="button"
        onClick={() => onCycleSort(sortKey)}
        className={`inline-flex items-center gap-1 text-left font-medium ${tc.focusRing} ${activeSort ? tc.text : ""}`}
      >
        {label}
        {activeSort && (
          <span aria-hidden className="text-xs">
            {activeSort.dir === "asc" ? "▲" : "▼"}
          </span>
        )}
      </button>
    </th>
  );
}

function CardTable({
  rows,
  matchingCardIds,
  hasSearch,
  onSelect,
  sort,
  onCycleSort,
}: ListProps & ListHeaderProps) {
  return (
    <div className={`overflow-hidden rounded-lg border ${tc.border}`}>
      <table className="w-full text-sm">
        <thead>
          <tr className={`${tc.glass} border-b ${tc.border}`}>
            <SortHeader
              label="#"
              sort={sort}
              onCycleSort={onCycleSort}
              sortKey="number"
            />
            <SortHeader
              label="Title"
              sort={sort}
              onCycleSort={onCycleSort}
              sortKey="title"
            />
            <SortHeader
              label="Due Date"
              sort={sort}
              onCycleSort={onCycleSort}
              sortKey="dueDate"
            />
            <SortHeader
              label="Column"
              sort={sort}
              onCycleSort={onCycleSort}
              sortKey="column"
            />
            <SortHeader
              label="Created"
              sort={sort}
              onCycleSort={onCycleSort}
              sortKey="created"
            />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const highlighted = hasSearch && matchingCardIds.has(row.id);
            return (
              <tr
                key={row.id}
                className={`${tc.bgHover} ${i < rows.length - 1 ? `border-b ${tc.borderSubtle}` : ""} ${highlighted ? "ring-2 ring-accent ring-inset" : ""}`}
              >
                <td className="px-3 py-2" data-testid="list-cell-number">
                  <CardTypeBadge
                    number={row.number}
                    cardTypeId={row.cardTypeId}
                    cardTypeColor={row.cardTypeColor}
                  />
                </td>
                <td
                  className={`px-3 py-2 ${tc.text}`}
                  data-testid="list-cell-title"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(row.id)}
                    className={`text-left font-medium ${tc.focusRing} rounded`}
                  >
                    {row.title}
                  </button>
                </td>
                <td
                  className={`px-3 py-2 ${tc.textMuted} whitespace-nowrap`}
                  data-testid="list-cell-due-date"
                >
                  {row.dueDate
                    ? formatDate(new Date(row.dueDate + "T00:00").getTime())
                    : "\u2014"}
                </td>
                <td
                  className={`px-3 py-2 ${tc.textMuted}`}
                  data-testid="list-cell-column"
                >
                  {row.columnTitle}
                </td>
                <td
                  className={`px-3 py-2 ${tc.textFaint} whitespace-nowrap`}
                  data-testid="list-cell-created"
                >
                  {formatDate(row.createdAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CardList({ rows, matchingCardIds, hasSearch, onSelect }: ListProps) {
  return (
    <ul aria-label="Cards" className="flex flex-col gap-2">
      {rows.map((row) => {
        const highlighted = hasSearch && matchingCardIds.has(row.id);
        return (
          <li key={row.id}>
            <button
              type="button"
              onClick={() => onSelect(row.id)}
              className={`w-full text-left rounded-lg border p-3 ${tc.border} bg-surface ${tc.bgHover} transition-colors ${highlighted ? "ring-2 ring-accent" : ""}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <CardTypeBadge
                  number={row.number}
                  cardTypeId={row.cardTypeId}
                  cardTypeColor={row.cardTypeColor}
                />
              </div>
              <p className={`text-sm font-medium ${tc.text} mb-1`}>
                {row.title}
              </p>
              <div className={`flex flex-col gap-0.5 text-xs ${tc.textFaint}`}>
                {row.cardTypeLabel && (
                  <span>
                    Type:{" "}
                    <span style={{ color: row.cardTypeColor }}>
                      {row.cardTypeLabel}
                    </span>
                  </span>
                )}
                <span>Column: {row.columnTitle}</span>
                {row.dueDate && (
                  <span>
                    Due:{" "}
                    {formatDate(new Date(row.dueDate + "T00:00").getTime())}
                  </span>
                )}
                <span>Created: {formatDate(row.createdAt)}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ListView() {
  const {
    columns,
    matchingCardIds,
    searchQuery,
    updateCard,
    moveCard,
    archiveCard,
  } = useBoard();
  const { cardTypes, cardDensity } = useTheme();

  const [detailCardId, setDetailCardId] = useState<string | null>(null);
  const [sort, setSort] = useState<SortState | null>(null);
  const detailCard = detailCardId
    ? findCardWithColumn(columns, detailCardId)
    : null;

  const rows = useMemo<CardRow[]>(
    () =>
      columns.flatMap((col, columnIndex) =>
        col.cards.map((card) => ({
          id: card.id,
          number: card.number,
          title: card.title,
          cardTypeId: card.cardTypeId,
          cardTypeLabel: card.cardTypeLabel,
          cardTypeColor: card.cardTypeColor,
          dueDate: card.dueDate,
          columnTitle: col.title,
          columnIndex,
          createdAt: card.createdAt,
        })),
      ),
    [columns],
  );

  const sortedRows = useMemo<CardRow[]>(() => {
    if (!sort) return rows;
    return [...rows].sort((a, b) => compareRows(a, b, sort.key, sort.dir));
  }, [rows, sort]);

  function cycleSort(key: SortKey) {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: "asc" };
      if (current.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  }

  const hasSearch = searchQuery.length >= 2;
  const isMobile = useIsMobile();

  const sharedProps: ListProps = {
    rows: sortedRows,
    matchingCardIds,
    hasSearch,
    onSelect: setDetailCardId,
  };

  return (
    <main className="mx-auto max-w-5xl p-6">
      {rows.length === 0 ? (
        <p className={`text-center py-12 ${tc.textMuted}`}>
          No cards yet. Switch to the board view to add some.
        </p>
      ) : (
        <>
          {isMobile && (
            <div className="mb-3 flex items-center gap-2">
              <label
                htmlFor="list-sort"
                className={`text-xs font-medium ${tc.textMuted}`}
              >
                Sort
              </label>
              <select
                id="list-sort"
                value={sort ? `${sort.key}:${sort.dir}` : "board"}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "board") {
                    setSort(null);
                    return;
                  }
                  const [key, dir] = value.split(":") as [SortKey, SortDir];
                  setSort({ key, dir });
                }}
                className={`rounded-md border ${tc.border} ${tc.glass} px-2 py-1 text-xs ${tc.text}`}
              >
                <option value="board">Board order</option>
                {SORT_OPTIONS.map((option) => (
                  <optgroup key={option.key} label={option.label}>
                    <option value={`${option.key}:asc`}>Ascending</option>
                    <option value={`${option.key}:desc`}>Descending</option>
                  </optgroup>
                ))}
              </select>
            </div>
          )}
          {isMobile ? (
            <CardList {...sharedProps} />
          ) : (
            <CardTable {...sharedProps} sort={sort} onCycleSort={cycleSort} />
          )}
        </>
      )}
      {detailCard && (
        <CardDetailModal
          open={!!detailCard}
          onClose={() => setDetailCardId(null)}
          card={detailCard.card}
          columnId={detailCard.columnId}
          columns={columns}
          density={cardDensity}
          onUpdate={(updates) =>
            updateCard(detailCard.columnId, detailCard.card.id, updates)
          }
          onMoveCard={(toColumnId) =>
            moveCard(detailCard.columnId, toColumnId, detailCard.card.id)
          }
          onArchive={() => {
            archiveCard(detailCard.columnId, detailCard.card.id);
            setDetailCardId(null);
          }}
          cardTypes={cardTypes}
        />
      )}
    </main>
  );
}
