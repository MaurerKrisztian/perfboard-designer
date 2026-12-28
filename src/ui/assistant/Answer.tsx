import {memo, useEffect, useRef, useState} from "react";
import {answerBlocks, type AnswerTable} from "../../features/assistant/tables";
import {descriptionHtml, inlineHtml} from "../../project-file/description";
import {Icon} from "../components/Icon";

// Both views use the same escaped, image-free Markdown as the rest of the answer.
function Table({table}: {table: AnswerTable}) {
  const cells = (row: string[], Tag: "td" | "th") => row.map((text, i) =>
    <Tag key={i} scope={Tag === "th" ? "col" : undefined} style={{textAlign: table.align[i]}}
      dangerouslySetInnerHTML={{__html: inlineHtml(text)}}/>);
  return <div className="ai-table-scroll" tabIndex={0} role="region" aria-label="Table contents">
    <table>
      <thead><tr>{cells(table.header, "th")}</tr></thead>
      <tbody>{table.rows.map((row, i) => <tr key={i}>{cells(row, "td")}</tr>)}</tbody>
    </table>
  </div>;
}

function TablePreview({table}: {table: AnswerTable}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (expanded) dialog.current?.showModal();
  }, [expanded]);
  const count = table.rows.length + (table.rows.length === 1 ? " row" : " rows");
  return <div className="ai-table">
    <div className="ai-table-bar">
      <span>{count}</span>
      <button type="button" className="btn-quiet" aria-haspopup="dialog" onClick={() => setExpanded(true)}>
        <Icon name="fit"/> Expand table
      </button>
    </div>
    <Table table={table}/>
    {expanded && <dialog ref={dialog} className="ai-table-dialog modal-card" aria-label="Expanded table"
      onKeyDown={e => e.stopPropagation()} onClose={() => setExpanded(false)}
      onClick={e => {if (e.target === e.currentTarget) e.currentTarget.close();}}>
      <div className="modal-header">
        <span className="modal-title">Table · {count}</span>
        <button type="button" className="close-btn" aria-label="Close table" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <Table table={table}/>
    </dialog>}
  </div>;
}

export const Answer = memo(function Answer({text}: {text: string}) {
  return <div className="ai-answer description-text">
    {answerBlocks(text).map((block, i) => typeof block === "string"
      ? <div key={i} dangerouslySetInnerHTML={{__html: descriptionHtml(block)}}/>
      : <TablePreview key={i} table={block}/>)}
  </div>;
});
