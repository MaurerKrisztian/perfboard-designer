import {Component, lazy, type ReactNode, Suspense, useState} from "react";
import {createPortal} from "react-dom";
import {Icon} from "../../components/Icon";
import {Modal} from "../../components/Modal";
import "./button.css";

const AUDIO_PROCESSING_ENABLED = true;
const Dialog = lazy(() => import("./AudioDialog"));

// Loading or drawing this experiment must not take down the running simulator.
class AudioBoundary extends Component<{close: () => void; children: ReactNode}> {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <Modal title="Audio processing" onClose={this.props.close}>
      <p className="modal-body">Audio processing couldn't start. Close this window and try again.</p>
    </Modal>;
  }
}

export function AudioButton() {
  const [open, setOpen] = useState(false);
  if (!AUDIO_PROCESSING_ENABLED) return null;
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="audio-open" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="wave"/> Audio processing <span className="audio-tag">Experimental</span>
      </button>
      {open && createPortal(
        <AudioBoundary close={close}>
          <Suspense fallback={<Modal title="Audio processing" onClose={close}><p className="modal-body">Loading…</p></Modal>}>
            <Dialog close={close}/>
          </Suspense>
        </AudioBoundary>, document.body)}
    </>
  );
}
