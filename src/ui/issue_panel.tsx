import React from "react";
import { evaluate } from "../scanner/policy_gate.ts";

/** Issue panel view: shows the verdict for the issue description. */
export function IssuePanel(props: { description: string; issueKey: string }): React.ReactElement {
  const r = evaluate({ content: props.description, source: "jira:" + props.issueKey });
  return (
    <div data-verdict={r.verdict}>
      <strong>{r.verdict}</strong>
      <ul>{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

