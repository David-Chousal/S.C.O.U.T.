// The parts of openapi.json (worker/openapi.json) the API reference shows. The page is drawn from the
// file the API serves, so the two cannot disagree.

interface Schema { type?: string; enum?: (string | number | null)[]; default?: string | number; minimum?: number; maximum?: number }
interface Content { example?: unknown }
interface SpecParameter { name: string; in: string; required?: boolean; description?: string; schema?: Schema }
interface SpecOperation {
  summary: string;
  description?: string;
  "x-group": string;
  "x-scope": string | null;
  parameters?: SpecParameter[];
  requestBody?: { content: Record<string, Content> };
  responses: Record<string, { description: string; content?: Record<string, Content> }>;
}

export interface ApiSpec { info: { version: string }; paths: Record<string, Record<string, SpecOperation>> }

export interface Parameter { name: string; required: boolean; kind: string; about: string }
export interface Operation {
  id: string;
  method: string;
  path: string;
  summary: string;
  about: string;
  scope: string | null;
  parameters: Parameter[];
  /** A file the request sends, or its example JSON. */
  body: { json: unknown } | { file: true } | null;
  reply: unknown;
  errors: { status: string; means: string }[];
}
export interface OperationGroup { name: string; operations: Operation[] }

/** "integer, 1 to 1000", "json or csv". */
function kindOf(schema: Schema = {}): string {
  const values = schema.enum?.filter((value) => value !== null);
  const kind = values ? values.join(" or ") : schema.type ?? "string";
  const range = schema.minimum !== undefined && schema.maximum !== undefined ? `, ${schema.minimum} to ${schema.maximum}` : "";
  return kind + range;
}

function parameterOf({ name, required = false, description = "", schema }: SpecParameter): Parameter {
  const fallback = schema?.default === undefined ? "" : `${description ? ". " : ""}Default ${schema.default}`;
  return { name, required, kind: kindOf(schema), about: description + fallback };
}

function bodyOf(operation: SpecOperation): Operation["body"] {
  if (!operation.requestBody) return null;
  const json = operation.requestBody.content["application/json"];
  return json ? { json: json.example } : { file: true };
}

function operationOf(path: string, method: string, operation: SpecOperation): Operation {
  return {
    id: `${method}-${path}`, method: method.toUpperCase(), path, summary: operation.summary, scope: operation["x-scope"],
    // The scope has its own line on the page.
    about: (operation.description ?? "").replace(/^Scope: [\w:]+(, and the token's owner must be (an admin|a member or admin))?\. ?/, ""),
    parameters: (operation.parameters ?? []).map(parameterOf), body: bodyOf(operation),
    reply: operation.responses["200"]?.content?.["application/json"]?.example,
    errors: Object.entries(operation.responses).filter(([status]) => status !== "200").map(([status, { description }]) => ({ status, means: description })),
  };
}

/** Every operation under its group, in the file's order. */
export function operationGroups(spec: ApiSpec): OperationGroup[] {
  const groups = new Map<string, Operation[]>();
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      const name = operation["x-group"];
      groups.set(name, [...(groups.get(name) ?? []), operationOf(path, method, operation)]);
    }
  }
  return [...groups].map(([name, operations]) => ({ name, operations }));
}

/** The operation as a curl command, with 1 for a buoy and the example body. */
export function curlFor({ method, path, body, scope }: Operation, origin: string): string {
  const url = `${origin}/api/v1${path.replace("{buoy_id}", "1").replace("{job_id}", "JOB_ID")}`;
  const parts = ["curl"];
  if (method === "POST") parts.push("-X POST");
  if (scope !== null || path === "/me") parts.push('-H "Authorization: Bearer $SCOUT_TOKEN"');
  if (body && "json" in body) parts.push('-H "Content-Type: application/json"', `-d '${JSON.stringify(body.json)}'`);
  else if (body) parts.push('-H "Content-Type: application/octet-stream"', "--data-binary @release.scoutfw");
  // curl sends no length for a POST without a body, and the API refuses one (worker/http.js bodyWithin).
  else if (method === "POST") parts.push("-d ''");
  return `${parts.join(" ")} ${url}`;
}
