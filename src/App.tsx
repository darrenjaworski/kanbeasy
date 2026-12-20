import { useCallback, useState } from "react";
import { Board } from "./components/board/Board";
import { BottomBar } from "./components/BottomBar";
import { CommandPalette } from "./components/CommandPalette";
import { Header, type ActiveModal } from "./components/Header";
import { HostClipboardBridge } from "./components/HostClipboardBridge";
import { WelcomeModal } from "./components/WelcomeModal";
import { OwlBuddy } from "./components/OwlBuddy";
import { ListView } from "./components/ListView";
import { CalendarView } from "./components/CalendarView";
import { useTheme } from "./theme/useTheme";
import { useCommandPaletteShortcut } from "./hooks";
import { useUndoToastGuard } from "./board/useUndoToast";

function App() {
  useUndoToastGuard();
  const { viewMode, keyboardShortcutsEnabled } = useTheme();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  useCommandPaletteShortcut(
    useCallback(() => {
      if (!keyboardShortcutsEnabled) return;
      setCommandPaletteOpen((prev) => !prev);
    }, [keyboardShortcutsEnabled]),
  );

  return (
    <div className="min-h-screen text-text transition-colors">
      <WelcomeModal />
      <Header
        activeModal={activeModal}
        onOpenModal={setActiveModal}
        onCloseModal={() => setActiveModal(null)}
      />
      {viewMode === "board" && <Board />}
      {viewMode === "list" && <ListView />}
      {viewMode === "calendar" && <CalendarView />}
      <BottomBar onOpenCommandPalette={() => setCommandPaletteOpen(true)} />
      <OwlBuddy />
      <HostClipboardBridge />
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenModal={setActiveModal}
      />
    </div>
  );
}

export default App;
