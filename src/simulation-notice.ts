import "./simulation-notice.css";

const SKIP_NOTICE_KEY = "skipSimulationNotice";

// The editor and shared boards use the same preference.
export function confirmSimulation(): Promise<boolean> {
  try {
    if (localStorage.getItem(SKIP_NOTICE_KEY) === "1") return Promise.resolve(true);
  } catch {
    // Show the notice when browser storage is unavailable.
  }

  const dialog = document.createElement("dialog");
  dialog.className = "simulation-notice";
  dialog.setAttribute("aria-labelledby", "simulation-notice-title");
  dialog.setAttribute("aria-describedby", "simulation-notice-summary");
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="simulation-notice-title">Circuit simulator <span>Beta</span></h2>
      <p id="simulation-notice-summary">Results are estimates and may be wrong.</p>
      <ul>
        <li>Explore voltages, currents and signals. Try switches and spot some wiring errors.</li>
        <li>Simplified models can miss faults. AVR and ESP32 boards run your sketch. You set other boards' pins by hand. Nothing here verifies electrical safety.</li>
      </ul>
      <p><strong>Check your design independently before building or applying power.</strong></p>
      <a href="../terms/" target="_blank" rel="noopener">Simulator terms and limitations</a>
      <a class="simulation-notice-video" href="../watch/simulator-tour/" target="_blank" rel="noopener">
        <img src="../video/circuit-simulator-tour-small.webp" alt="" width="96" height="54" />
        <span><strong>New to it? Watch the tour</strong> 3½ minutes, opens in a new tab</span>
      </a>
      <label><input type="checkbox" /> Don’t show this again in this browser</label>
      <div>
        <button value="cancel" autofocus>Cancel</button>
        <button value="run">Run simulation</button>
      </div>
    </form>`;
  // Keep the editor's shortcuts from acting behind the dialog.
  dialog.addEventListener("keydown", event => event.stopPropagation());
  return new Promise(resolve => {
    dialog.addEventListener("close", () => {
      const run = dialog.returnValue === "run";
      if (run && dialog.querySelector("input")?.checked) {
        try {
          localStorage.setItem(SKIP_NOTICE_KEY, "1");
        } catch {
          // A blocked preference write should still let the simulation run.
        }
      }
      dialog.remove();
      resolve(run);
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  });
}
