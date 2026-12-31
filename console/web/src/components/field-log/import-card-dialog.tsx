"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Banner } from "@/components/feedback/banner";
import { useToast } from "@/components/feedback/toaster";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import type { CardCounts } from "@/lib/api/types";
import { parseCard, type CardRows } from "@/lib/card/parse";
import { sendCard } from "@/lib/card/send";
import { announceDataChanged } from "@/lib/data-changed";
import { plural, tableTime } from "@/lib/format";

interface ImportCardDialogProps {
  buoy: { buoy_id: number; label: string };
  onClose: () => void;
}

type Step =
  | { at: "choose" }
  | { at: "checking" | "importing"; sent: number; total: number }
  | { at: "ready"; card: CardRows; counts: CardCounts };

const messageOf = (failure: unknown) => (failure instanceof Error ? failure.message : "The console did not answer. Try again.");
const buoyName = (id: number) => `SCOUT-${String(id).padStart(2, "0")}`;

/** Why these files hold nothing to import, or null. */
function refusal(card: CardRows, label: string): string | null {
  if (card.rows.length > 0) return null;
  const [other] = [...card.others.keys()];
  if (other !== undefined) return `This card is from ${buoyName(other)}, not ${label}. Open that buoy's page to import it.`;
  return "No readings in those files. Choose the .CSV files in the card's DATA folder.";
}

function Summary({ card, counts }: { card: CardRows; counts: CardCounts }) {
  const others = [...card.others.values()].reduce((sum, n) => sum + n, 0);
  const left = [
    counts.skipped + card.broken > 0 && `${plural(counts.skipped + card.broken, "line")} could not be read`,
    others > 0 && `${plural(others, "reading")} from another buoy`,
  ].filter(Boolean);
  return (
    <>
      {card.span && <p>{plural(card.rows.length, "reading")}, {tableTime(Date.parse(card.span.from))} to {tableTime(Date.parse(card.span.to))} UTC.</p>}
      <dl className="sc-card-import">
        <div><dt>New</dt><dd>{counts.added}</dd><dd className="sc-help">The radio never delivered these</dd></div>
        <div><dt>Filled in</dt><dd>{counts.completed}</dd><dd className="sc-help">Already here; the card adds what the radio leaves out</dd></div>
        <div><dt>Unchanged</dt><dd>{counts.unchanged}</dd><dd className="sc-help">Already here, the same</dd></div>
      </dl>
      {left.length > 0 && <Banner tone="caution">Left out: {left.join(", ")}.</Banner>}
    </>
  );
}

/** Merges a retrieved SD card into the buoy's readings. Choosing the files only checks them; nothing
 * is stored until Import, and importing the same card again changes nothing. */
export function ImportCardDialog({ buoy, onClose }: ImportCardDialogProps) {
  const { show } = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>({ at: "choose" });
  const [problem, setProblem] = useState("");
  const busy = step.at === "checking" || step.at === "importing";
  const changes = step.at === "ready" ? step.counts.added + step.counts.completed : 0;

  async function check(files: FileList | null) {
    if (!files || files.length === 0) return;
    setProblem("");
    setStep({ at: "checking", sent: 0, total: 0 });
    try {
      const card = parseCard(await Promise.all([...files].map((file) => file.text())), buoy.buoy_id);
      const refused = refusal(card, buoy.label);
      if (refused) throw new Error(refused);
      const total = card.rows.length;
      const counts = await sendCard(buoy.buoy_id, card.rows, true, (sent) => setStep({ at: "checking", sent, total }));
      setStep({ at: "ready", card, counts });
    } catch (failure) {
      setProblem(messageOf(failure));
      setStep({ at: "choose" });
    }
    if (picker.current) picker.current.value = "";
  }

  async function run(ready: Extract<Step, { at: "ready" }>) {
    const total = ready.card.rows.length;
    setProblem("");
    setStep({ at: "importing", sent: 0, total });
    try {
      const done = await sendCard(buoy.buoy_id, ready.card.rows, false, (sent) => setStep({ at: "importing", sent, total }));
      show({ tone: "ok", title: `Card imported: ${done.added} new, ${done.completed} filled in` });
      announceDataChanged();
      onClose();
    } catch (failure) {
      setProblem(`The import stopped part way. What was sent is kept; press Import to carry on. ${messageOf(failure)}`);
      setStep(ready);
    }
  }

  return (
    <Dialog open title={`Import ${buoy.label}'s SD card`} onClose={busy ? () => undefined : onClose}
      footer={<>
        <Key onClick={onClose} disabled={busy}>Cancel</Key>
        {step.at === "ready" && <Key onClick={() => picker.current?.click()}>Choose other files</Key>}
        {step.at === "ready"
          ? <Key variant="primary" disabled={changes === 0} onClick={() => void run(step)}>Import</Key>
          : <Key variant="primary" disabled={busy} data-autofocus="" onClick={() => picker.current?.click()}>Choose files</Key>}
      </>}>
      <div className="sc-dialog__body">
        <input ref={picker} className="sc-visually-hidden" type="file" multiple accept=".csv,text/csv" tabIndex={-1} aria-label="Card files"
          onChange={(event) => void check(event.target.files)} />
        {step.at === "choose" && <>
          <p>Put the card in this computer and open its <b>DATA</b> folder. Choose every .CSV file in it; there is one for each day.</p>
          <p className="sc-help">You see what would change before anything is stored. Recordings stay on the card.</p>
        </>}
        {busy && (
          <div className="sc-progress" role="progressbar" aria-label={step.at === "checking" ? "Checking the card" : "Importing"}
            aria-valuemin={0} aria-valuemax={step.total} aria-valuenow={step.sent}>
            <span className="sc-progress__meta"><span>{step.at === "checking" ? "Checking the card…" : "Importing…"}</span>
              {step.total > 0 && <span className="sc-help">{step.sent} of {step.total}</span>}</span>
            <span className="sc-progress__track"><b style={{ "--p": `${step.total ? (100 * step.sent) / step.total : 0}%` } as CSSProperties} /></span>
          </div>
        )}
        {step.at === "ready" && <Summary card={step.card} counts={step.counts} />}
        {step.at === "ready" && changes === 0 && <p>Everything on this card is already here, so there is nothing to import.</p>}
        {problem && <Banner tone="failed">{problem}</Banner>}
      </div>
    </Dialog>
  );
}
