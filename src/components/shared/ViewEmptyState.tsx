import { tc } from "../../theme/classNames";

type Props = Readonly<{
  message: string;
  onGoToBoard: () => void;
}>;

/** Empty state for a non-board view: says what to do and offers a way back. */
export function ViewEmptyState({ message, onGoToBoard }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <p className={tc.textMuted}>{message}</p>
      <button
        type="button"
        onClick={onGoToBoard}
        className={`${tc.button} rounded-md px-3 py-1.5`}
      >
        Go to board
      </button>
    </div>
  );
}
