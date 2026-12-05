# forge-contextguard

Deterministic, regex-free prompt-injection and capability gate for Atlassian Forge apps, Rovo agents and MCP tools.

- Scanner: BiDi controls (U+202A..202E, U+2066..2069), Unicode tag characters (U+E0000..E007F, decoded), zero-width obfuscation, fixed injection phrases.
- Policy gate: ALLOW / QUARANTINE / BLOCK with a structured audit receipt; malformed input fails closed; tool-error text is scanned; tool and capability allow-lists.
- Surfaces: `rovo:agent` + `action` (see `manifest.yml`), `jira:issuePanel`, an MCP-style JSON-RPC handler, and a graph-node filter for knowledge-graph results.

`manifest.yml` follows the documented Forge module shapes; replace `app.id` with the value from `forge register`. The MCP handler and graph filter are transport-agnostic libraries; wiring them to a tenant is left to the deployer.

```
npm install
npm run typecheck
npm test   # Node 22.18+ (native TypeScript type stripping)
```

MIT licensed.

