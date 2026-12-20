import { tc } from "../../theme/classNames";

type AddColumnProps = Readonly<{
  handleOnClick: () => void;
  /** `strip`: a slim control after the last column. `empty`: the call to action on an empty board. */
  variant?: "strip" | "empty";
}>;

export function AddColumn({
  handleOnClick,
  variant = "strip",
}: AddColumnProps) {
  if (variant === "empty") {
    return (
      <button
        type="button"
        onClick={handleOnClick}
        aria-label="Add column"
        className={`w-full max-w-80 shrink-0 self-start rounded-lg border border-dashed ${tc.border} p-3 text-sm flex flex-col text-center ${tc.textMuted} ${tc.bgHover} transition-colors ${tc.focusRing}`}
        data-testid="add-column-button"
      >
        <div className="min-h-28 flex items-center justify-center">
          Add your first column
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleOnClick}
      aria-label="Add column"
      className={`h-10 w-40 shrink-0 self-start rounded-md border border-dashed ${tc.border} text-sm ${tc.textFaint} ${tc.textHover} ${tc.bgHover} transition-colors ${tc.focusRing}`}
      data-testid="add-column-button"
    >
      + Add column
    </button>
  );
}
