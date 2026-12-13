import {reportUsage} from "../../features/analytics";
import {open555Example} from "../../features/project/open-example";
import {Icon} from "../components/Icon";

export function OpenExampleChoice() {
  const openExample = () => {
    reportUsage({name: "empty_board_choice", start_choice: "example"});
    open555Example();
  };

  return (
    <button className="empty-board-choice" onClick={openExample}>
      <Icon name="chip" className="icon empty-board-choice-icon"/>
      <span className="empty-board-choice-text">
        <strong>Open an example</strong>
        <span>Explore a 555 LED blinker with a schematic, breadboard and perfboard.</span>
      </span>
    </button>
  );
}
