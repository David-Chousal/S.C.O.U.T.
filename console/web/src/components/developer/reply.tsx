import { StatusDot } from "@/components/dashboard/status-dot";
import type { RestReply } from "@/lib/api/types";

/** JSON indented for reading; anything else exactly as sent. */
function pretty(body: string): string {
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

/** The real answer to a Run: its status, how long it took, and the body. */
export function Reply({ reply }: { reply: RestReply }) {
  const ok = reply.status < 400;
  return (
    <div className="sc-dev-stack" role="status">
      <span className="sc-row"><StatusDot state={ok ? "ok" : "failed"} word={`${reply.status} ${ok ? "OK" : "Error"}`} /><span className="sc-help">{reply.ms} ms</span></span>
      <pre className="sc-dev-code" tabIndex={0} aria-label="Reply"><code>{pretty(reply.body)}</code></pre>
    </div>
  );
}
