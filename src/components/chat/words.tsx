import { Fragment } from "react";

/** Shows **bold** words, and keeps "1-2 months" on one line. */
export function Words({ text }: { text: string }) {
  return text.split(/(\*\*.+?\*\*)/).map((part, index) =>
    part.startsWith("**") ? <b key={index}><Whole text={part.slice(2, -2)} /></b> : <Whole key={index} text={part} />,
  );
}

/** Shows an official sentence, with Lumi's light on the [words in brackets]. */
export function Official({ sentence }: { sentence: string }) {
  return sentence.split(/(\[.+?\])/).map((part, index) =>
    part.startsWith("[") ? <mark key={index}><Whole text={part.slice(1, -1)} /></mark> : <Whole key={index} text={part} />,
  );
}

function Whole({ text }: { text: string }) {
  return text.split(/(\d+[-–]\d+)/).map((part, index) =>
    index % 2 ? <span key={index} className="whole">{part}</span> : <Fragment key={index}>{part}</Fragment>,
  );
}

export const bare = (text: string) => text.replace(/\*\*|[[\]]/g, "");

/** Two official pages that give different amounts, side by side. */
export function Two({ amounts }: { amounts: { amount: string; title: string }[] }) {
  return (
    <div className="two">
      {amounts.map(({ amount, title }) => (
        <div key={title}>
          <b>{amount}</b>
          <span>a month, on the page “{title}”</span>
        </div>
      ))}
    </div>
  );
}
