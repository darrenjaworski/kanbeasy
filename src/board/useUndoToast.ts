import { useCallback, useEffect, useState } from "react";
import { useBoard } from "./useBoard";
import type { ArchivedCard, Column } from "./types";
import { useToast } from "../components/shared/useToast";

type ActiveUndoToast = {
  id: number;
  pending: boolean;
  columns: Column[];
  archive: ArchivedCard[];
  dismiss: () => void;
};

let nextUndoToastId = 1;
let activeUndoToast: ActiveUndoToast | null = null;

/**
 * Keeps the active undo toast synchronized with board state so that any
 * subsequent board mutation dismisses the toast rather than letting Undo
 * revert a different action. Mounted at the app root as well as inside
 * `useUndoToast` so the guard survives unmounting of the component that
 * triggered the toast (e.g. removing a column or closing Settings).
 */
export function useUndoToastGuard(): void {
  const { columns, archive } = useBoard();

  useEffect(() => {
    if (!activeUndoToast) return;
    if (activeUndoToast.pending) {
      activeUndoToast = {
        ...activeUndoToast,
        pending: false,
        columns,
        archive,
      };
      return;
    }
    if (
      activeUndoToast.columns !== columns ||
      activeUndoToast.archive !== archive
    ) {
      const toDismiss = activeUndoToast.dismiss;
      activeUndoToast = null;
      toDismiss();
    }
  }, [columns, archive]);
}

export function useUndoToast() {
  const { columns, archive, undo } = useBoard();
  const { show, dismiss } = useToast();
  const [seq, setSeq] = useState(0);

  useEffect(() => {
    if (!activeUndoToast) return;
    if (activeUndoToast.pending) {
      activeUndoToast = {
        ...activeUndoToast,
        pending: false,
        columns,
        archive,
      };
      return;
    }
    if (
      activeUndoToast.columns !== columns ||
      activeUndoToast.archive !== archive
    ) {
      const toDismiss = activeUndoToast.dismiss;
      activeUndoToast = null;
      toDismiss();
    }
  }, [columns, archive, seq]);

  const showUndo = useCallback(
    (message: string) => {
      const id = nextUndoToastId++;
      activeUndoToast = {
        id,
        pending: true,
        columns,
        archive,
        dismiss,
      };
      setSeq((s) => s + 1);
      show({
        message,
        action: {
          label: "Undo",
          onClick: () => {
            if (activeUndoToast?.id === id) {
              activeUndoToast = null;
            }
            undo();
          },
        },
        onDismiss: () => {
          if (activeUndoToast?.id === id) {
            activeUndoToast = null;
          }
        },
      });
    },
    [columns, archive, dismiss, show, undo],
  );

  return { showUndo };
}
