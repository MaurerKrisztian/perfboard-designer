import {useEffect, useRef, useState} from "react";
import type {ProgrammedPart} from "../../features/programs";
import {networkOf, WebBrowser} from "../../features/simulation/simulation-programs";
import {SimulationState} from "../../features/simulation/simulation-state";
import {useSimulation} from "../simulation/use-simulation";

// The web page a program serves over its board's WiFi, in a browser of its own (src/simulation-player/
// web-page/). It's there from when it's first looked at, and stays as it is while another tab shows.

interface WebPageProps {
  mcu: ProgrammedPart;
  // Whether the program's in the running circuit.
  runs: boolean;
  hidden: boolean;
}

export function WebPage({mcu: {part, ref}, runs, hidden}: WebPageProps) {
  const [looked, setLooked] = useState(!hidden);
  const box = useRef<HTMLDivElement>(null);
  const browser = useRef<WebBrowser | undefined>(undefined);
  useEffect(() => {
    if (!hidden) setLooked(true);
  }, [hidden]);
  useEffect(() => {
    if (!looked) return;
    const made = browser.current = new WebBrowser(ref);
    box.current?.append(made.element);
    return () => {
      browser.current = undefined;
      made.destroy();
    };
  }, [looked, ref]);

  const network = useSimulation(() => runs ? networkOf(part) : undefined);
  const version = useSimulation(() => network?.version);
  const paused = useSimulation(() => SimulationState.paused);
  useEffect(() => browser.current?.update(network, !runs ? "stopped" : paused ? "paused" : "runs"), [network, version, runs, paused, looked, ref]);
  return <div className="program-web" ref={box} hidden={hidden}/>;
}
