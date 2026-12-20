import { useMemo, type CSSProperties } from "react";
import type { Card } from "../../board/types";
import { Column } from "./Column";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { asDOMAttributes } from "../../utils/dnd";

export function SortableColumnItem({
  id,
  title,
  cards,
  canDrag,
  style,
  index,
  columnCount,
  onOpenDetail,
}: Readonly<{
  id: string;
  title: string;
  cards: Card[];
  canDrag: boolean;
  style?: React.CSSProperties;
  index?: number;
  columnCount?: number;
  onOpenDetail?: (cardId: string) => void;
}>) {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, data: { type: "column" } });

  const combinedStyle: CSSProperties = useMemo(
    () => ({
      ...style,
      transform: CSS.Transform.toString(transform),
      transition,
      zIndex: isDragging ? 10 : undefined,
    }),
    [style, transform, transition, isDragging],
  );

  return (
    <div ref={setNodeRef} style={combinedStyle}>
      <Column
        index={index}
        id={id}
        title={title}
        cards={cards}
        canDrag={canDrag}
        columnCount={columnCount}
        onOpenDetail={onOpenDetail}
        isDragging={isDragging}
        dragHandleRef={setActivatorNodeRef}
        dragHandleProps={asDOMAttributes<HTMLButtonElement>(
          attributes,
          listeners,
        )}
      />
    </div>
  );
}
