import { evaluate } from "../scanner/policy_gate.ts";
import type { AuditReceipt } from "../scanner/policy_gate.ts";

/** Handler for the `scan-content-action` Forge action (manifest key scan-content-fn). */
export function scanContentAction(payload: { text?: unknown; source?: string }): AuditReceipt {
  const text = typeof payload?.text === "string" ? payload.text : undefined;
  return evaluate({ content: text as string, source: payload?.source ?? "rovo:action" });
}

