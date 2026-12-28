# Experimental audio processing

The only entry point is `AudioButton` in `../SimulationPanel.tsx`. Set `AUDIO_PROCESSING_ENABLED` in `AudioButton.tsx` to false to hide it. To remove the feature, delete the button and its import from the panel, this directory and `tests/simulation-audio.test.mjs`. The two projects in `examples/audio/` are ordinary project files and can be kept independently. No solver or file format changes are needed.

The [user guide](../../../../guide/audio-processing/index.html) covers the controls and both examples. Its entry is `guideAudioProcessing` in `vite.config.ts`.

Opening the lazy-loaded dialog pauses the live simulation. The dialog keeps the connections and input level for each circuit until it closes. **Advanced settings** opens automatically for uncertain connections. **Render & play** enables playback on the button click and plays the processed result once when ready. Turning off **Play after rendering** allows silent export.

A render starts a separate worker with a copy of the active circuit and controls, or a built-in example. The worker replaces an input test tone with a 50 Ω source, sets switched jack contacts and measures the voltage between the two output nets. Closing the dialog discards the recording and restores the previous pause state. **Open as new project** explicitly imports the selected example and adds a bench generator to it.

- Files are decoded locally and mixed down to mono. Each render is limited to 30 seconds. Cancellation, closing, a 15-second stall or a two-minute time limit terminates the worker.
- After 100 ms of settling, the solver advances once per sample at 44.1 kHz. This previews electrical signals using the existing component models. Accuracy depends on those models and the time step. Nonlinear circuits can alias, and slow circuits can retain startup transients.
- The result reports the removed DC mean and the peak AC voltage. Without normalization, ±1 V is full scale. Normalization sets the peak to 90% of full scale. Playback and 16-bit PCM export use the same short edge fades. The volume slider only affects listening.

Run `node --test tests/simulation-audio.test.mjs` from the repository root to check the example layouts, routing, signal levels and WAV encoding.
