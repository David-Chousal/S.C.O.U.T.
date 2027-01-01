"use client";

import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { CopyCommand } from "@/components/help/copy-command";
import { Icon } from "@/components/ui/icon";
import { api } from "@/lib/api/client";
import { curlFor, operationGroups, type ApiSpec, type Operation } from "@/lib/developer/spec";
import { useApi } from "@/lib/use-api";

/** The file marks names as `code`, as OpenAPI descriptions do. */
const withCode = (text: string) => text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

function Parameters({ parameters }: { parameters: Operation["parameters"] }) {
  return (
    <div className="sc-table-wrap">
      <table className="sc-table sc-dev-params">
        <thead><tr><th scope="col">Parameter</th><th scope="col">Value</th><th scope="col">About</th></tr></thead>
        <tbody>
          {parameters.map((p) => (
            <tr key={p.name}><th scope="row"><code>{p.name}</code></th><td>{p.kind}</td><td>{withCode([p.required && "Required", p.about].filter(Boolean).join(". "))}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Endpoint({ operation }: { operation: Operation }) {
  const { method, path, summary, about, scope, parameters, reply, errors } = operation;
  return (
    <details className="sc-dev-endpoint">
      <summary>
        <span className="sc-badge">{method}</span>
        <code className="sc-dev-endpoint__path">{path}</code>
        <span className="sc-dev-endpoint__summary">{summary}</span>
        <Icon name="chevron-down" />
      </summary>
      <div className="sc-dev-endpoint__body">
        <p className="sc-help">{scope ? <>Needs the <code>{scope}</code> scope.</> : path === "/me" ? "Works with any token." : "Needs no token."}{about && <> {withCode(about)}</>}</p>
        {parameters.length > 0 && <Parameters parameters={parameters} />}
        <CopyCommand what={`the ${method} ${path} example`} command={curlFor(operation, window.location.origin)} />
        {reply !== undefined && (
          <div className="sc-dev-stack">
            <h4 className="sc-tag">Example reply</h4>
            <pre className="sc-dev-code" tabIndex={0} aria-label={`Example reply of ${method} ${path}`}><code>{JSON.stringify(reply, null, 2)}</code></pre>
          </div>
        )}
        {errors.length > 0 && (
          <div className="sc-dev-stack">
            <h4 className="sc-tag">Errors</h4>
            <dl className="sc-dev-errors">{errors.map((e) => <div key={e.status}><dt>{e.status}</dt><dd>{withCode(e.means)}</dd></div>)}</dl>
          </div>
        )}
      </div>
    </details>
  );
}

/** Developer → API reference: every endpoint, drawn from the openapi.json the API serves. */
export function ReferenceTab() {
  const { data, error, reload } = useApi<ApiSpec>(api.openapi);
  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={6} label="Loading the API reference" />;
  return (
    <section className="sc-bay" aria-labelledby="reference-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="reference-title">API reference</h2>
        <a className="sc-link" href="/api/v1/openapi.json">openapi.json</a>
      </div>
      <p className="sc-help">
        Every path starts with <code>{window.location.origin}/api/v1</code>. Send your token in the <code>Authorization</code> header.
        Times are UTC, and a failed request answers with <code>error</code> in words.
      </p>
      {operationGroups(data).map((group) => (
        <div key={group.name} className="sc-dev-group">
          <h3 className="sc-tag">{group.name}</h3>
          {group.operations.map((operation) => <Endpoint key={operation.id} operation={operation} />)}
        </div>
      ))}
    </section>
  );
}
