import "./simulation-notice.css";

// Both the editor and shared boards ask before loading the simulator, including
// the keyboard shortcut and links requesting playback. Stopping never prompts.
export function confirmSimulation(): Promise<boolean> {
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
      <div>
        <button value="cancel" autofocus>Cancel</button>
        <button value="run">Run simulation</button>
      </div>
    </form>`;
  // Keep the editor's shortcuts from acting behind the dialog.
  dialog.addEventListener("keydown", event => event.stopPropagation());
  return new Promise(resolve => {
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "run");
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  });
}
