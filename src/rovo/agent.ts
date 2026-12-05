import { scanContentAction } from "./actions.ts";

/** Human-readable summary the Rovo agent returns after calling the scan action. */
export function summarize(text: string, source = "rovo:agent"): string {
  const r = scanContentAction({ text, source });
  if (r.verdict === "ALLOW") return "ALLOW: no hidden instructions found.";
  return r.verdict + " (" + r.errorClass + "): " + r.reasons.join("; ");
}

