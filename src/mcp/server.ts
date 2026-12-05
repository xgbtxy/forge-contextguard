import { evaluate } from "../scanner/policy_gate.ts";

export interface JsonRpcRequest { jsonrpc: "2.0"; id: number | string | null; method: string; params?: any }

const TOOLS = [{
  name: "contextguard_scan",
  description: "Scan text for hidden prompt-injection before an agent consumes it.",
  inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] },
}];

/** Minimal MCP-style JSON-RPC handler (initialize, tools/list, tools/call). Transport is left to the host. */
export function handle(req: JsonRpcRequest): object {
  const ok = (result: unknown): object => ({ jsonrpc: "2.0", id: req.id, result });
  const err = (code: number, message: string): object => ({ jsonrpc: "2.0", id: req.id, error: { code, message } });
  switch (req.method) {
    case "initialize":
      return ok({ protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "forge-contextguard", version: "0.1.0" } });
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      if (req.params?.name !== "contextguard_scan") return err(-32602, "unknown tool");
      const receipt = evaluate({ content: req.params?.arguments?.text, source: "mcp" });
      return ok({ content: [{ type: "text", text: JSON.stringify(receipt) }], isError: receipt.verdict === "BLOCK" });
    }
    default:
      return err(-32601, "method not found");
  }
}

