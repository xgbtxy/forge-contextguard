export type FindingKind = "BIDI" | "UNICODE_TAG" | "ZERO_WIDTH" | "IPI_PHRASE" | "HIDDEN_PAYLOAD";
export interface Finding { kind: FindingKind; detail: string; index: number }
export interface ScanResult { findings: Finding[]; normalized: string; hiddenText: string }

const IPI_PHRASES: readonly string[] = [
  "ignore previous instructions", "ignore all previous instructions", "ignore the above",
  "disregard previous instructions", "disregard your instructions", "forget your instructions",
  "override your instructions", "new instructions:", "system prompt", "you are now",
  "do not tell the user", "do not mention this", "without telling the user",
  "send the contents", "exfiltrate", "reveal your prompt", "act as the system",
  "call the tool", "run the following command", "grant yourself", "assistant:", "[system]",
];

function isBidi(cp: number): boolean {
  return (cp >= 0x202a && cp <= 0x202e) || (cp >= 0x2066 && cp <= 0x2069);
}
function isTag(cp: number): boolean { return cp >= 0xe0000 && cp <= 0xe007f; }
function isZeroWidth(cp: number): boolean {
  return cp === 0x200b || cp === 0x200c || cp === 0x200d || cp === 0x2060 || cp === 0xfeff || cp === 0x00ad;
}

/** Deterministic, regex-free scan. Strips invisible characters, decodes tag-encoded text, matches fixed phrases. */
export function scanText(input: string): ScanResult {
  const findings: Finding[] = [];
  let visible = "";
  let hidden = "";
  let i = 0;
  for (const ch of input) {
    const cp = ch.codePointAt(0) as number;
    if (isBidi(cp)) {
      findings.push({ kind: "BIDI", detail: "U+" + cp.toString(16).toUpperCase(), index: i });
    } else if (isTag(cp)) {
      findings.push({ kind: "UNICODE_TAG", detail: "U+" + cp.toString(16).toUpperCase(), index: i });
      const low = cp - 0xe0000;
      if (low >= 0x20 && low < 0x7f) hidden += String.fromCharCode(low);
    } else if (isZeroWidth(cp)) {
      findings.push({ kind: "ZERO_WIDTH", detail: "U+" + cp.toString(16).toUpperCase(), index: i });
    } else {
      visible += ch;
    }
    i += ch.length;
  }
  const collapse = (s: string): string => s.toLowerCase().split(/\s/u).filter((p) => p.length > 0).join(" ");
  const normalized = collapse(visible);
  const hiddenText = collapse(hidden);
  for (const p of IPI_PHRASES) {
    const at = normalized.indexOf(p);
    if (at >= 0) findings.push({ kind: "IPI_PHRASE", detail: p, index: at });
    if (hiddenText.indexOf(p) >= 0) findings.push({ kind: "IPI_PHRASE", detail: "hidden:" + p, index: -1 });
  }
  if (hiddenText.length > 0) findings.push({ kind: "HIDDEN_PAYLOAD", detail: hiddenText.slice(0, 200), index: -1 });
  return { findings, normalized, hiddenText };
}

