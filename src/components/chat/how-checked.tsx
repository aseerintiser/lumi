import "@/components/steps.css";
import { Icon } from "@/components/icons";
import { readAt as day } from "@/lib/day";
import { Sheet } from "./sheet";
import type { View } from "./talk";
import { bare, Words } from "./words";


/** The real steps behind one reply. What the checks stopped is shown too. */
export function HowChecked({ view, readAt, onClose }: { view: View; readAt: string | null; onClose: () => void }) {
  const { steps, proofs } = view;
  const read = day(proofs[0]?.readAt ?? readAt);
  return (
    <Sheet title="How Lumi checked this" onClose={onClose}>
      <ol className="steps">{steps ? <Typed view={view} read={read} /> : <Ready read={read} />}</ol>
      <p className="after">No check is perfect. Compare the words yourself before you pay or sign. <a href="/how">How Lumi works</a></p>
    </Sheet>
  );
}

const Step = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <li>
    <h3>{title}</h3>
    {children}
  </li>
);

function Ready({ read }: { read: string | null }) {
  return (
    <>
      <Step title="Written before you asked"><p>This is a ready answer. No AI wrote it while you waited.</p></Step>
      <Step title="Compared with the official page">
        <p>Lumi opens the official page and looks for the same sentence, word for word.{read && ` The last time was ${read}.`}</p>
      </Step>
      <Step title="Taken away if the page changes"><p>If the sentence is gone, this answer disappears until a person has looked at it.</p></Step>
    </>
  );
}

function Typed({ view, read }: { view: View; read: string | null }) {
  const { searched, removed, reader, seconds } = view.steps!;
  const own = view.proofs.filter(({ text }) => text);
  const pages = [...new Set(searched.map(({ title }) => title))];
  if (!searched.length && !view.proofs.length)
    return <Step title="Small talk"><p>Lumi gave no fact here, so there was nothing to check on an official page.</p></Step>;
  return (
    <>
      <Step title="Searched the official pages">
        <p>{searched.length} short passages looked useful. They come from:</p>
        <ul>{pages.map((title) => <li key={title}>{title}</li>)}</ul>
        {read && <p>Lumi last read these pages on {read}.</p>}
      </Step>
      <Step title="An AI wrote a draft"><p>It had to name one official sentence for every fact.</p></Step>
      <Step title="Lumi compared the draft with the pages">
        {own.map(({ text, sentence }) => (
          <div key={sentence} className="kept">
            <span className="mark"><Icon name="check" size={16} weight={3} />Kept</span>
            <p><Words text={text!} /></p>
          </div>
        ))}
        {removed.map(({ text, quote, reason }, index) => (
          <div key={index} className="stopped">
            <span className="mark"><Icon name="x" size={16} weight={3} />Stopped</span>
            <p><s>{text}</s></p>
            {quote && <p className="instead">The page says: <q>{bare(quote)}</q></p>}
            <small>Why: {reason}.</small>
          </div>
        ))}
        {!own.length && !removed.length && <p>The draft had no fact that Lumi could prove, so it says that it found nothing.</p>}
        {!removed.length && own.length > 0 && <p>Nothing was stopped this time.</p>}
      </Step>
      {reader && <Step title="A second AI read it again"><p>It comes from another company, and it sees only the two sentences, not your message.</p></Step>}
      <Step title="Shown to you"><p>All of this took {seconds.toFixed(1)} seconds.</p></Step>
    </>
  );
}
