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
import { useCommandPaletteShortcut, useIsMobile } from "./hooks";
import { useUndoToastGuard } from "./board/useUndoToast";

function App() {
  useUndoToastGuard();
  const { viewMode } = useTheme();
  const isMobile = useIsMobile();
  const boardFillsWindow = viewMode === "board" && !isMobile;
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  useCommandPaletteShortcut(
    useCallback(() => {
      setCommandPaletteOpen((prev) => !prev);
    }, []),
  );

  return (
    <div
      className={`text-text transition-colors ${
        // The desktop board scrolls inside itself so its horizontal scrollbar
        // sits at the bottom of the window, not under the tallest column.
        boardFillsWindow
          ? "flex h-dvh flex-col overflow-hidden"
          : "min-h-screen"
      }`}
    >
      <WelcomeModal />
      <Header
        activeModal={activeModal}
        onOpenModal={setActiveModal}
        onCloseModal={() => setActiveModal(null)}
      />
      {viewMode === "board" && <Board />}
      {viewMode === "list" && <ListView />}
      {viewMode === "calendar" && <CalendarView />}
      <BottomBar />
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
