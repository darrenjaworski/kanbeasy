import {
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { useBoard } from "../../board/useBoard";
import { useInlineEdit } from "../../hooks";
import { tc } from "../../theme/classNames";

/** Lets the column menu's Rename action focus and select the title. */
export type ColumnTitleEditHandle = Readonly<{ focus: () => void }>;

type Props = Readonly<{
  id: string;
  title: string;
  index?: number;
  ref?: Ref<ColumnTitleEditHandle>;
}>;

export function ColumnTitleEdit({ id, title, index, ref }: Props) {
  const { updateColumn } = useBoard();
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    },
  }));
  const [tempTitle, setTempTitle] = useState(title);
  // Follow the stored title when it changes elsewhere. Adjusting state during
  // render avoids the extra render an effect would cause.
  const [syncedTitle, setSyncedTitle] = useState(title);
  if (syncedTitle !== title) {
    setSyncedTitle(title);
    setTempTitle(title);
  }

  const revertTitle = useCallback(() => setTempTitle(title), [title]);
  const saveTitle = useCallback(
    (value: string) => updateColumn(id, value),
    [id, updateColumn],
  );

  const { onKeyDown, onBlur } = useInlineEdit({
    originalValue: title,
    onSave: saveTitle,
    onRevert: revertTitle,
  });

  return (
    <div className="min-w-0 flex-1">
      <input
        ref={inputRef}
        type="text"
        aria-label="Column title"
        className={`${tc.input} w-full px-0 py-0 text-base font-semibold tracking-tight opacity-80 rounded-xs`}
        value={tempTitle}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setTempTitle(e.target.value)}
        id={`${id}-title`}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        data-testid={`column-title-input-${index}`}
      />
    </div>
  );
}
