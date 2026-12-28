import {Component, lazy, ReactNode, Suspense, useEffect} from "react";
import {profile, type Profile} from "../../features/assistant/api";
import {AccountState} from "../../state/AccountState";
import {ProjectState} from "../../state/ProjectState";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {setSheet} from "../layout/layout-store";
import {createStore, useStore} from "../lib/store";

// The local launcher supplies a simulated session. In a build, never probe for
// access while signed out or while the editor is checking a remembered account.
function session() {
  if (__PERFBOARD_AI_TRIAL__) return "local-trial";
  return AccountState.status === "signed-in" ? AccountState.user?.email : undefined;
}

const panel = createStore<{account?: string; user?: Profile; open?: boolean; revision: number;
  moved?: {project?: string; key?: string}}>({revision: 0});
const Chat = __PERFBOARD_AI_URL__ ? lazy(() => import("./Chat")) : undefined;

// Each project has a conversation of its own, so opening another starts a new one.
const conversation = (project?: string, moved = panel.get().moved) => moved && moved.project === project ? moved.key : project;

// A design from the chat that opens as a new project takes the conversation with it.
export function openFromChat(open: () => void) {
  const key = conversation(ProjectState.current?.id);
  open();
  panel.set({moved: {project: ProjectState.current?.id, key}});
}

export function useAssistantProfile() {
  const account = useEditor(session);
  return useStore(panel, state => account && state.account === account ? state.user : undefined);
}

function refresh() {
  panel.set(state => ({revision: state.revision + 1}));
}

function useAccessCheck() {
  const account = useEditor(session);
  const revision = useStore(panel, state => state.revision);
  useEffect(() => {
    panel.set({account, user: undefined, open: undefined});
  }, [account]);

  useEffect(() => {
    if (!account) return;
    let pending: AbortController | undefined;
    async function check() {
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
      const user = await profile(signal).catch(() => undefined);
      if (controller.signal.aborted || session() !== account) return;
      const matches = __PERFBOARD_AI_TRIAL__ ? !!user?.trial : user?.email === account;
      if (!user || !matches || user.plan === "disabled" || user.limitNano <= 0) {
        panel.set({user: undefined, open: undefined});
        return;
      }
      const previous = panel.get().user;
      // Changing permissions also discards pending edits and the previous conversation.
      if (previous?.plan !== user.plan || previous.email !== user.email) {
        panel.set({user, open: undefined});
      } else {
        panel.set({user});
      }
    }
    const onFocus = () => {void check();};
    void check();
    window.addEventListener("focus", onFocus);
    // Reconcile revocations in a tab left open without polling every editor user.
    const timer = window.setInterval(() => {
      if (!document.hidden && panel.get().user) void check();
    }, 60000);
    return () => {
      pending?.abort();
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [account, revision]);
}

export function openDesignAssistant() {
  if (panel.get().user?.plan !== "pro") return;
  setSheet(undefined);
  panel.set({open: true});
  refresh();
}

export function AssistantButton() {
  const open = useStore(panel, state => !!state.open);
  const user = useAssistantProfile();
  if (!user) return null;
  return (
    <button id="assistantButton" className={open ? "active-mode" : "btn-quiet"} title="Ask AI"
      aria-label="Ask AI" aria-expanded={open} aria-controls="assistantPanel"
      onClick={() => {setSheet(undefined); panel.set({open: !open}); if (!open) refresh();}}>
      <Icon name="sparkle"/><span className="btn-label">Ask AI</span>
    </button>
  );
}

function close() {
  panel.set({open: false});
  document.getElementById("assistantButton")?.focus();
}

// Keep the canvas mounted and usable even if loading the optional chunk fails.
class PanelBoundary extends Component<{children: ReactNode}> {
  state = {failed: false};
  static getDerivedStateFromError() {
    return {failed: true};
  }
  render() {
    return this.state.failed ? <div role="alert">Assistant unavailable. <button onClick={close}>Close</button></div> : this.props.children;
  }
}

export function Assistant() {
  useAccessCheck();
  const open = useStore(panel, state => state.open);
  const moved = useStore(panel, state => state.moved);
  const project = useEditor(() => ProjectState.current?.id);
  const user = useAssistantProfile();
  if (!user || !Chat || open === undefined) return null;
  return (
    <aside id="assistantPanel" hidden={!open} aria-label="AI assistant"
      onKeyDown={e => {
        e.stopPropagation();
        if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
      }}>
      <PanelBoundary>
        <Suspense fallback={<button onClick={close}>Loading assistant…</button>}>
          <Chat key={JSON.stringify([conversation(project, moved), user.email, user.plan])} user={user} refresh={refresh} open={open} close={close}/>
        </Suspense>
      </PanelBoundary>
    </aside>
  );
}
