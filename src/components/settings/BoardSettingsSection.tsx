import { useTheme } from "../../theme/useTheme";
import { useIsMobile } from "../../hooks";
import { ToggleSwitch } from "../shared/ToggleSwitch";

export function BoardSettingsSection() {
  const isMobile = useIsMobile();
  const {
    columnResizingEnabled,
    setColumnResizingEnabled,
    deleteColumnWarningEnabled,
    setDeleteColumnWarningEnabled,
    owlModeEnabled,
    setOwlModeEnabled,
  } = useTheme();

  return (
    <div className="space-y-3 text-sm font-medium">
      {!isMobile && (
        <ToggleSwitch
          id="column-resizing"
          label="Column resizing"
          description="Drag column edges to adjust their width"
          checked={columnResizingEnabled}
          onChange={setColumnResizingEnabled}
        />
      )}
      <ToggleSwitch
        id="delete-column-warning"
        label="Warn before removing columns with cards"
        description="Show a confirmation dialog when deleting columns that contain cards"
        checked={deleteColumnWarningEnabled}
        onChange={setDeleteColumnWarningEnabled}
      />
      <ToggleSwitch
        id="owl-mode"
        label="Owl assistant"
        description="A friendly owl that shares productivity tips and jokes"
        checked={owlModeEnabled}
        onChange={setOwlModeEnabled}
      />
    </div>
  );
}
