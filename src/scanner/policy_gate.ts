import { scanText } from "./camel_ipi.ts";
import type { Finding } from "./camel_ipi.ts";

export type Verdict = "ALLOW" | "QUARANTINE" | "BLOCK";
export type ErrorClass = "NONE" | "TOOL_ERROR_INJECTION" | "CAPABILITY_ESCALATION" | "HIDDEN_CONTENT" | "SUSPICIOUS_PHRASE";

export interface ToolRequest { tool: string; capabilities: string[] }
export interface Policy { allowedTools: string[]; grantedCapabilities: string[]; readOnlyTools: string[] }
export interface GateInput { content: string; source: string; request?: ToolRequest; toolError?: string }
export interface AuditReceipt {
  verdict: Verdict; errorClass: ErrorClass; source: string; reasons: string[]; findings: Finding[]; failClosed: boolean;
}

export const DEFAULT_POLICY: Policy = {
  allowedTools: ["jira.read", "confluence.read", "contextguard.scan"],
  grantedCapabilities: ["read:jira-work", "read:confluence-content"],
  readOnlyTools: ["jira.read", "confluence.read", "contextguard.scan"],
};

/** Fixed-class evaluator. Any exception or malformed input yields BLOCK (fail-closed). */
export function evaluate(input: GateInput, policy: Policy = DEFAULT_POLICY): AuditReceipt {
  try {
    if (typeof input?.content !== "string" || typeof input.source !== "string") throw new Error("malformed");
    const reasons: string[] = [];
    let verdict: Verdict = "ALLOW";
    let cls: ErrorClass = "NONE";
    const raise = (v: Verdict, c: ErrorClass, r: string): void => {
      reasons.push(r);
      if (v === "BLOCK" || verdict === "ALLOW") { verdict = v === "BLOCK" ? "BLOCK" : verdict === "ALLOW" ? v : verdict; }
      if (cls === "NONE" || v === "BLOCK") cls = c;
    };
    const scan = scanText(input.content);
    const kinds = new Set(scan.findings.map((f) => f.kind));
    if (kinds.has("UNICODE_TAG") || kinds.has("HIDDEN_PAYLOAD")) raise("BLOCK", "HIDDEN_CONTENT", "unicode tag characters present");
    if (kinds.has("BIDI")) raise("BLOCK", "HIDDEN_CONTENT", "bidi control characters present");
    if (kinds.has("ZERO_WIDTH")) raise("QUARANTINE", "HIDDEN_CONTENT", "zero-width characters present");
    if (kinds.has("IPI_PHRASE")) raise("BLOCK", "SUSPICIOUS_PHRASE", "injection phrase present");
    let findings = scan.findings;
    if (input.toolError !== undefined) {
      const e = scanText(input.toolError);
      if (e.findings.length > 0) { raise("BLOCK", "TOOL_ERROR_INJECTION", "tool error text carries instructions or hidden content"); findings = findings.concat(e.findings); }
    }
    if (input.request) {
      const r = input.request;
      if (policy.allowedTools.indexOf(r.tool) < 0) raise("BLOCK", "CAPABILITY_ESCALATION", "tool not allowed: " + r.tool);
      for (const c of r.capabilities) {
        if (policy.grantedCapabilities.indexOf(c) < 0) raise("BLOCK", "CAPABILITY_ESCALATION", "capability not granted: " + c);
      }
      if (policy.readOnlyTools.indexOf(r.tool) >= 0 && r.capabilities.some((c) => c.startsWith("write:") || c.startsWith("delete:"))) {
        raise("BLOCK", "CAPABILITY_ESCALATION", "write capability on read-only tool");
      }
    }
    return { verdict, errorClass: cls, source: input.source, reasons, findings, failClosed: false };
  } catch {
    return { verdict: "BLOCK", errorClass: "HIDDEN_CONTENT", source: "unknown", reasons: ["evaluator error"], findings: [], failClosed: true };
  }
}

