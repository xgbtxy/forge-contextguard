# forge-contextguard

[![CI](https://github.com/xgbtxy/forge-contextguard/actions/workflows/ci.yml/badge.svg)](https://github.com/xgbtxy/forge-contextguard/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-0f766e.svg)](./package.json)

Deterministic, regex-free prompt-injection and capability gate for Atlassian Forge apps, Rovo agents and MCP tools.

**Live sandbox (runs the real scanner in your browser): https://xgbtxy.github.io/forge-contextguard/**

- Scanner: BiDi controls (U+202A..202E, U+2066..2069), Unicode tag characters (U+E0000..E007F, decoded), zero-width obfuscation, fixed injection phrases.
- Policy gate: ALLOW / QUARANTINE / BLOCK with a structured audit receipt; malformed input fails closed; tool-error text is scanned; tool and capability allow-lists.
- Surfaces: `rovo:agent` + `action` (see `manifest.yml`), `jira:issuePanel`, an MCP-style JSON-RPC handler, and a graph-node filter for knowledge-graph results.

`manifest.yml` follows the documented Forge module shapes; replace `app.id` with the value from `forge register`. The MCP handler and graph filter are transport-agnostic libraries; wiring them to a tenant is left to the deployer.

## Architecture

```mermaid
flowchart LR
  A[Jira / Confluence / PR text] --> S[scanText: BiDi, Unicode Tags, zero-width, IPI phrases]
  T[Tool error text] --> S
  S --> G[evaluate: policy gate]
  R[Tool + capability request] --> G
  G -->|ALLOW| OK[Rovo agent / MCP tool proceeds]
  G -->|QUARANTINE / BLOCK| X[Withheld + audit receipt]
  G --> W[Teamwork Graph filter: only ALLOW nodes synced]
```

## Measured performance

`npm run bench` (Node v22.21.0, Windows x64, 2000 iterations per case after warmup, full `evaluate()` including the audit receipt):

| Case | Size | Evals/s | MB/s | p50 | p99 |
|---|---|---|---|---|---|
| benign | 1 KB | 19,764 | 20.4 | 42 us | 250 us |
| benign | 16 KB | 1,521 | 24.3 | 642 us | 1.56 ms |
| hidden Unicode Tags | 1 KB | 24,169 | 25.4 | 34 us | 92 us |
| BiDi + visible phrase | 1 KB | 20,843 | 20.0 | 41 us | 97 us |

Numbers are from one developer machine; rerun locally for your own hardware.

## Tests

32 tests (`npm test`): benign controls (multilingual, emoji, empty, narrow no-break space), every detection class, boundary code points, fail-closed behaviour, MCP, graph filter, Rovo summary, and a check that the browser bundle `docs/engine.js` is byte-identical to a fresh build from `src/` and returns identical receipts.

```
npm install
npm run typecheck
npm test          # Node 22.18+ (native TypeScript type stripping)
npm run bench
npm run build:demo   # regenerates docs/engine.js from src/
```

## Scope and limits

The gate is deterministic: it catches hidden characters and a fixed phrase list, not arbitrary natural-language attacks. See [SECURITY.md](SECURITY.md).

## Support

If this project helps your Forge / Rovo / MCP workflow, please consider starring the repo on GitHub.  
More tools & notes: [xgbtxy.github.io](https://xgbtxy.github.io/) · MIT open-source (always free) — [Sponsor / Tip](https://xgbtxy.github.io/tip.html).

MIT licensed.
