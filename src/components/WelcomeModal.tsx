import { useEffect, useState } from "react";
import { Modal } from "./shared/Modal";
import { BoardViewIcon } from "./icons";
import { tc } from "../theme/classNames";
import { STORAGE_KEYS } from "../constants/storage";
import { kvGet, kvSet } from "../utils/db";
import { useIsMobile } from "../hooks";
import { commandPaletteShortcut } from "../utils/shortcutLabel";

export function WelcomeModal() {
  const isMobile = useIsMobile();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenWelcome = kvGet<string | null>(
      STORAGE_KEYS.HAS_SEEN_WELCOME,
      null,
    );
    if (!hasSeenWelcome) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    kvSet(STORAGE_KEYS.HAS_SEEN_WELCOME, "true");
    setIsVisible(false);
  };

  return (
    <Modal
      open={isVisible}
      onClose={handleClose}
      icon={BoardViewIcon}
      title="Welcome to Kanbeasy"
    >
      <div className="mb-4 space-y-3 text-sm" data-testid="welcome-description">
        <p>Your board is ready with a few example cards.</p>
        <ul className="list-disc pl-4 space-y-1">
          <li>Move cards to the right as work progresses.</li>
          <li>Open a card to add notes, a checklist or a due date.</li>
          <li>
            Everything stays on this device. Back it up from Settings → Data.
          </li>
          {!isMobile && (
            <li>Press {commandPaletteShortcut()} to see every command.</li>
          )}
        </ul>
      </div>
      <button
        onClick={handleClose}
        className={`${tc.button} w-full rounded-md px-3 py-1.5`}
        data-testid="get-started-button"
      >
        Get started
      </button>
    </Modal>
  );
}
