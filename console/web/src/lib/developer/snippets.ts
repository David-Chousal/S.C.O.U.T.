// Ready-to-run scripts for the Developer page: read one buoy's readings in a time range. Each takes
// the token from SCOUT_TOKEN, so a pasted script never carries a secret into a shared notebook.

export type Language = "curl" | "python" | "javascript";

export const LANGUAGES: readonly { value: Language; label: string }[] = [
  { value: "curl", label: "curl" },
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
];

export interface SnippetRequest {
  /** The console's address, like https://console.scoutscu.com. */
  origin: string;
  buoyId: number;
  /** UTC, like 2026-10-30T00:00:00Z. */
  from: string;
  to: string;
}

/** The most readings the API sends in one page (worker/readings.js). */
const PAGE = 1000;

export const readingsPath = (buoyId: number, from: string, to: string, limit: number): string =>
  `/buoys/${buoyId}/readings?from=${from}&to=${to}&limit=${limit}`;

function curl({ origin, buoyId, from, to }: SnippetRequest): string {
  return `curl -H "Authorization: Bearer $SCOUT_TOKEN" \\
  "${origin}/api/v1${readingsPath(buoyId, from, to, PAGE)}&format=csv" \\
  -o readings.csv`;
}

function python({ origin, buoyId, from, to }: SnippetRequest): string {
  return `import os
import pandas as pd
import requests

url = "${origin}/api/v1/buoys/${buoyId}/readings"
headers = {"Authorization": f"Bearer {os.environ['SCOUT_TOKEN']}"}
params = {"from": "${from}", "to": "${to}", "limit": ${PAGE}}

rows = []
while True:
    reply = requests.get(url, headers=headers, params=params, timeout=30)
    reply.raise_for_status()
    page = reply.json()
    rows += page["readings"]
    if not page["next_cursor"]:
        break
    params["cursor"] = page["next_cursor"]

readings = pd.DataFrame(rows)
print(readings.head())`;
}

function javascript({ origin, buoyId, from, to }: SnippetRequest): string {
  return `const url = new URL("${origin}/api/v1/buoys/${buoyId}/readings");
url.search = new URLSearchParams({ from: "${from}", to: "${to}", limit: "${PAGE}" });
const headers = { Authorization: \`Bearer \${process.env.SCOUT_TOKEN}\` };

const readings = [];
for (;;) {
  const reply = await fetch(url, { headers });
  if (!reply.ok) throw new Error((await reply.json()).error);
  const page = await reply.json();
  readings.push(...page.readings);
  if (!page.next_cursor) break;
  url.searchParams.set("cursor", page.next_cursor);
}
console.log(readings.length, readings[0]);`;
}

const WRITE: Record<Language, (request: SnippetRequest) => string> = { curl, python, javascript };

export const snippet = (language: Language, request: SnippetRequest): string => WRITE[language](request);

/** What the snippet needs or leaves behind, in a sentence. */
export const SNIPPET_NOTE: Record<Language, string> = {
  curl: "Saves up to 1,000 readings to readings.csv. For more, use Python or JavaScript, which follow every page.",
  python: "Needs requests and pandas. Follows every page, so a long range comes back whole.",
  javascript: "Runs in Node 18 or newer as an .mjs file. Follows every page, so a long range comes back whole.",
};
