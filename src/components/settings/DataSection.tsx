import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "../../theme/useTheme";
import { useBoard } from "../../board/useBoard";
import { useUndoToast } from "../../board/useUndoToast";
import { tc } from "../../theme/classNames";
import { exportBoard } from "../../utils/exportBoard";
import { readImportFile } from "../../utils/importBoard";
import { ConfirmDialog } from "../shared/ConfirmDialog";
import { useToast } from "../shared/useToast";

type ClearTarget = "board" | "settings" | "all";

const CLEAR_CONFIRM_COPY: Record<
  ClearTarget,
  Readonly<{ title: string; message: string }>
> = {
  board: {
    title: "Clear board data?",
    message: "Removes all columns and cards. You can undo this from the board.",
  },
  settings: {
    title: "Clear settings?",
    message: "Resets appearance and preferences to their defaults.",
  },
  all: {
    title: "Clear all data?",
    message:
      "Removes all columns and cards and resets every setting. Settings can't be restored.",
  },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function useStorageInfo() {
  const [usage, setUsage] = useState<string | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [requestDeclined, setRequestDeclined] = useState(false);

  // Capability flags captured once (the Storage API shape doesn't change at runtime).
  const [capabilities] = useState(() => ({
    hasPersist: typeof navigator.storage?.persist === "function",
    hasPersisted: typeof navigator.storage?.persisted === "function",
  }));

  const request = useCallback(async () => {
    setRequestDeclined(false);
    const granted = await navigator.storage.persist().catch(() => false);
    setPersisted(granted);
    setRequestDeclined(!granted);
    return granted;
  }, []);

  useEffect(() => {
    if (navigator.storage?.estimate) {
      void navigator.storage.estimate().then((est) => {
        if (est.usage !== undefined) {
          setUsage(formatBytes(est.usage));
        }
      });
    }
    if (capabilities.hasPersisted) {
      void navigator.storage.persisted().then(setPersisted);
    }
  }, [capabilities.hasPersisted]);

  return {
    usage,
    persisted,
    requestDeclined,
    ...capabilities,
    request,
  };
}

function StorageStatus({
  persisted,
  canRequest,
  hasPersisted,
  requestDeclined,
  requesting,
  onRequest,
}: Readonly<{
  persisted: boolean | null;
  canRequest: boolean;
  hasPersisted: boolean;
  requestDeclined: boolean;
  requesting: boolean;
  onRequest: () => void;
}>) {
  if (!hasPersisted || persisted === null) return null;

  return (
    <p>
      <span className={tc.textFaint}>Storage:</span>{" "}
      {persisted ? (
        "protected"
      ) : requestDeclined ? (
        "Your browser declined. Export a backup to be safe."
      ) : canRequest ? (
        <>
          Your browser may clear this data when space runs low.{" "}
          <button
            type="button"
            onClick={onRequest}
            disabled={requesting}
            className={`font-medium underline ${tc.focusRing} cursor-pointer disabled:opacity-60`}
          >
            {requesting ? "Requesting…" : "Keep my data"}
          </button>
        </>
      ) : (
        "Your browser may clear this data when space runs low."
      )}
    </p>
  );
}

export function DataSection() {
  const {
    setThemeId,
    setThemePreference,
    setCardDensity,
    setColumnResizingEnabled,
    setDeleteColumnWarningEnabled,
    setOwlModeEnabled,
    setViewMode,
    setCardTypePresetId,
    setCardTypes,
    setDefaultCardTypeId,
    resetSettings,
  } = useTheme();
  const { setColumns, resetBoard, setNextCardNumber } = useBoard();
  const { show } = useToast();
  const { showUndo } = useUndoToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState("");
  const [importStatus, setImportStatus] = useState<
    "idle" | "importing" | "complete"
  >("idle");
  const [pendingClear, setPendingClear] = useState<ClearTarget | null>(null);

  const handleClearBoard = () => {
    resetBoard();
    setNextCardNumber(1);
    showUndo("Board cleared");
  };

  const handleClearSettings = () => {
    resetSettings();
  };

  const handleClearAll = () => {
    resetBoard();
    setNextCardNumber(1);
    resetSettings();
  };

  const handleConfirmClear = () => {
    if (pendingClear === "board") {
      handleClearBoard();
    } else if (pendingClear === "settings") {
      handleClearSettings();
    } else if (pendingClear === "all") {
      handleClearAll();
    }
    setPendingClear(null);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError("");
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus("importing");

    const minDelay = new Promise<void>((r) => setTimeout(r, 300));
    const result = await Promise.all([readImportFile(file), minDelay]).then(
      ([r]) => r,
    );

    // Reset so re-selecting the same file triggers onChange again
    e.target.value = "";

    if (!result.ok) {
      setImportError(result.error);
      setImportStatus("idle");
      return;
    }

    const { columns, archive, nextCardNumber, settings } = result.data;

    setColumns(columns, archive);
    setNextCardNumber(nextCardNumber);
    setThemePreference(settings.themePreference);
    if (settings.theme) {
      setThemeId(settings.theme);
    }
    setCardDensity(settings.cardDensity);
    setColumnResizingEnabled(settings.columnResizingEnabled);
    setDeleteColumnWarningEnabled(settings.deleteColumnWarning);
    setOwlModeEnabled(settings.owlModeEnabled);
    setViewMode(settings.viewMode);
    setCardTypePresetId(settings.cardTypePresetId);
    setCardTypes(settings.cardTypes);
    setDefaultCardTypeId(settings.defaultCardTypeId);

    setImportStatus("complete");
    show({ message: "Board imported" });
    setTimeout(() => setImportStatus("idle"), 600);
  };

  const {
    usage,
    persisted,
    hasPersist,
    hasPersisted,
    requestDeclined,
    request,
  } = useStorageInfo();
  const [requesting, setRequesting] = useState(false);

  const handleRequestPersistence = async () => {
    setRequesting(true);
    try {
      await request();
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="space-y-2">
      {(usage !== null || persisted !== null) && (
        <div className={`rounded-md px-3 py-2 text-xs ${tc.glass}`}>
          {usage !== null && (
            <p>
              <span className={tc.textFaint}>Storage used:</span> {usage}
            </p>
          )}
          <StorageStatus
            persisted={persisted}
            canRequest={hasPersist}
            hasPersisted={hasPersisted}
            requestDeclined={requestDeclined}
            requesting={requesting}
            onRequest={() => void handleRequestPersistence()}
          />
        </div>
      )}
      <button
        type="button"
        onClick={exportBoard}
        className={`${tc.button} w-full rounded-md px-3 py-1.5`}
      >
        Export board data
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={(e) => void handleImport(e)}
        data-testid="import-file-input"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={importStatus !== "idle"}
        className={`${tc.button} w-full rounded-md px-3 py-1.5 disabled:opacity-60`}
      >
        {importStatus === "importing" && (
          <span className="inline-flex items-center gap-2">
            <svg
              className="size-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Importing…
          </span>
        )}
        {importStatus === "complete" && "Import complete"}
        {importStatus === "idle" && "Import board data"}
      </button>
      {importError && (
        <p role="alert" className={`text-xs ${tc.error}`}>
          {importError}
        </p>
      )}
      <div className="space-y-1">
        <h3 className={`text-xs font-medium ${tc.textMuted}`}>Danger zone</h3>
        <button
          type="button"
          onClick={() => setPendingClear("board")}
          className={`${tc.dangerButton} w-full rounded-md px-3 py-1 text-xs`}
        >
          Clear board data
        </button>
        <button
          type="button"
          onClick={() => setPendingClear("settings")}
          className={`${tc.dangerButton} w-full rounded-md px-3 py-1 text-xs`}
        >
          Clear settings
        </button>
        <button
          type="button"
          onClick={() => setPendingClear("all")}
          className={`${tc.dangerButton} w-full rounded-md px-3 py-1 text-xs`}
        >
          Clear all data
        </button>
      </div>
      <ConfirmDialog
        open={pendingClear !== null}
        onClose={() => setPendingClear(null)}
        onConfirm={handleConfirmClear}
        title={pendingClear ? CLEAR_CONFIRM_COPY[pendingClear].title : ""}
        message={pendingClear ? CLEAR_CONFIRM_COPY[pendingClear].message : ""}
        confirmLabel="Clear"
      />
    </div>
  );
}
