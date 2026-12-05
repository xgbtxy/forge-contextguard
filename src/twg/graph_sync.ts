import { evaluate } from "../scanner/policy_gate.ts";
import type { Verdict } from "../scanner/policy_gate.ts";

export interface GraphNode { id: string; type: string; text: string }
export interface TrustAnnotation { nodeId: string; verdict: Verdict; reasons: string[] }

/**
 * Computes trust annotations for nodes fetched from a knowledge graph (e.g. Teamwork Graph
 * results). Fetching is host-specific; this module only filters. Non-ALLOW nodes are withheld.
 */
export function annotate(nodes: GraphNode[]): { safe: GraphNode[]; annotations: TrustAnnotation[] } {
  const safe: GraphNode[] = [];
  const annotations: TrustAnnotation[] = [];
  for (const n of nodes) {
    const r = evaluate({ content: n.text, source: "graph:" + n.type + ":" + n.id });
    annotations.push({ nodeId: n.id, verdict: r.verdict, reasons: r.reasons });
    if (r.verdict === "ALLOW") safe.push(n);
  }
  return { safe, annotations };
}

