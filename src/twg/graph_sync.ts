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


export type TwgSource = "jira" | "confluence";
export interface TwgQueryOptions { sources?: TwgSource[]; text: string; first?: number }

/**
 * Builds a Teamwork Graph GraphQL query string for use with `requestTeamworkGraph(query)`
 * from `@forge/api`. Search text is escaped as a GraphQL string literal; results must then
 * be passed through annotate() so non-ALLOW nodes are withheld (fail closed).
 */
export function buildTeamworkGraphQuery(opts: TwgQueryOptions): string {
  const sources = opts.sources && opts.sources.length ? opts.sources : (["jira", "confluence"] as TwgSource[]);
  const first = Math.max(1, Math.min(50, Math.trunc(opts.first ?? 10)));
  const text = JSON.stringify(String(opts.text ?? ""));
  const types = sources.map((s) => (s === "jira" ? "JiraIssue" : "ConfluencePage")).join(", ");
  return "query ContextGuardTwg { search(query: " + text + ", first: " + first +
    ", types: [" + types + "]) { nodes { id type title body } } }";
}

/** Fail-closed: converts raw graph response nodes to GraphNode[] and filters via annotate(). */
export function filterGraphResponse(resp: unknown): { safe: GraphNode[]; annotations: TrustAnnotation[] } {
  const raw = (resp as any)?.data?.search?.nodes;
  if (!Array.isArray(raw)) return { safe: [], annotations: [] };
  const nodes: GraphNode[] = raw.map((n: any) => ({
    id: String(n?.id ?? "unknown"), type: String(n?.type ?? "unknown"),
    text: typeof n?.body === "string" ? n.body : (typeof n?.title === "string" ? n.title : ""),
  }));
  return annotate(nodes);
}
