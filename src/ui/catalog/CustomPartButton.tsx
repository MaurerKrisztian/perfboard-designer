import {Icon} from "../components/Icon";
import {openDialog} from "../dialogs/dialog-store";

// A failed search can supply the name in any of the four custom part editors.
export function CustomPartButton({query, onClose, showName}: {
  query?: string; onClose?: () => void; showName?: boolean;
}) {
  const name = query?.trim().slice(0, 60);
  return (
    <button type="button" className="custom-part-button" onClick={() => {
      onClose?.();
      openDialog({kind: "custom-part", initialName: name || undefined});
    }}>
      <Icon name="plus"/>
      <span>{showName && name ? `Create custom part “${name}”` : "Custom part"}</span>
    </button>
  );
}
