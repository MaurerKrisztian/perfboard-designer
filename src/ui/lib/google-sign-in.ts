import {GOOGLE_CLIENT_ID} from "../../features/account/account-api";

// Load Google Identity Services when a sign-in button is shown. The server verifies the
// returned ID token before opening a session.

const SCRIPT_URL = "https://accounts.google.com/gsi/client";

interface GoogleIdentityServices {
  initialize(options: {client_id: string; callback: (response: {credential?: string}) => void; ux_mode?: "popup"; auto_select?: boolean}): void;
  renderButton(element: HTMLElement, options: Record<string, string | number | (() => void)>): void;
  disableAutoSelect(): void;
}

declare global {
  interface Window {
    google?: {accounts: {id: GoogleIdentityServices}};
  }
}

let loading: Promise<GoogleIdentityServices> | undefined;
// Where the credential goes: the button on screen now.
let receive: (credential: string) => void = () => undefined;

function loadGoogle(): Promise<GoogleIdentityServices> {
  loading ??= new Promise<GoogleIdentityServices>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      const id = window.google?.accounts.id;
      if (!id) {
        reject(new Error("Google's sign-in didn't load."));
        return;
      }
      // Google's own popup, not FedCM (use_fedcm_for_button): where a browser's FedCM can't get a
      // token, the button does nothing at all and says why only in the console.
      id.initialize({client_id: GOOGLE_CLIENT_ID, ux_mode: "popup", callback: response => {
        if (response.credential) receive(response.credential);
      }});
      resolve(id);
    };
    script.onerror = () => reject(new Error("Google's sign-in couldn't be loaded. A content blocker may be stopping it."));
    document.head.append(script);
  }).catch(err => {
    loading = undefined;
    throw err;
  });
  return loading;
}

// Draws Google's button in `element`; a click on it signs in and hands `onCredential` the credential.
export async function renderGoogleButton(element: HTMLElement, onCredential: (credential: string) => void,
  onClick: () => void, signal: AbortSignal) {
  const id = await loadGoogle();
  if (signal.aborted) return;
  receive = onCredential;
  // Google renders a fixed-width iframe. Redraw it when the dialog narrows or rotates.
  let previousWidth = 0;
  const observer = new ResizeObserver(() => {
    const width = Math.min(320, element.clientWidth);
    if (!width || width === previousWidth) return;
    previousWidth = width;
    element.replaceChildren();
    id.renderButton(element, {
      type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "pill",
      width, click_listener: onClick,
    });
  });
  observer.observe(element);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    if (receive === onCredential) receive = () => undefined;
  });
}

// After signing out, so Google doesn't sign them straight back in.
export function forgetGoogleChoice() {
  window.google?.accounts.id.disableAutoSelect();
}
