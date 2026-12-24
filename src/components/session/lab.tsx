import { useState } from "react";
import { questions } from "@content/answers";
import type { Proof } from "@/components/chat/talk";
import { Official, Words } from "@/components/chat/words";
import { Icon } from "@/components/icons";
import { SmallLantern } from "@/components/lantern";
import { Switch } from "./switch";

const PARTS = [
  {
    id: "source",
    label: "Official source",
    hint: "The sentence from the office itself",
    lesson: "All fifteen students had a moment of trust when Lumi named an office they could recognise.",
  },
  {
    id: "limits",
    label: "Clear limits",
    hint: "Who the answer is for, and who is speaking",
    lesson: "“New students are not all the same.” (P15) An answer should say who it is for.",
  },
  {
    id: "character",
    label: "Friendly character",
    hint: "The small lantern and a kind first line",
    lesson: "The students did not ask Lumi to be friendly. They asked it to be clear. So the character stays small.",
  },
] as const;

type Part = (typeof PARTS)[number]["id"];
const ANSWERS = ["Yes", "I would check first", "No"];

/** One real answer with three parts to turn on and off. The visitor compares only with themself. */
export function Lab({ question, text, proof }: { question: string; text: string; proof: Proof | null }) {
  const [on, setOn] = useState<Part[]>([]);
  const [last, setLast] = useState<Part | null>(null);
  const [said, setSaid] = useState<Record<string, string>>({});
  if (!proof) return <p className="lead">The office has just changed its page, so there is no safe answer to show here today.</p>;

  const has = (part: Part) => on.includes(part);
  const name = PARTS.filter(({ id }) => has(id)).map(({ label }) => label).join(" + ") || "Only the answer";
  const lesson = PARTS.find(({ id }) => id === last)?.lesson;
  const turn = (part: Part, now: boolean) => {
    setOn(now ? [...on, part] : on.filter((one) => one !== part));
    setLast(now ? part : null);
  };

  return (
    <>
      <p className="lead">Here is one answer. Turn its parts on and off, and see when you would act on it.</p>
      <div className="lab">
        <div className="parts" role="group" aria-label="Parts of the answer">
          {PARTS.map(({ id, label, hint }) => <Switch key={id} on={has(id)} onChange={(now) => turn(id, now)} label={label} hint={hint} />)}
          <p className="lesson" aria-live="polite">{lesson ?? "Turn on a part to see what the study says about it."}</p>
        </div>
        <div className="screen">
          <p className="asked">{questions[question]}</p>
          {has("character") && <div className="face"><SmallLantern height={40} /> <span>Good that you ask early.</span></div>}
          <p className="tell"><Words text={text} /></p>
          {has("limits") && <p className="limit">This is for one person coming to Tampere. I am an AI and not part of {proof.institution}.</p>}
          {has("source") && (
            <div className="card">
              <div className="source"><span className="tag">{proof.institution}</span><span>{proof.title}</span></div>
              <p className="official"><Official sentence={proof.sentence} /></p>
              <a className="link" href={proof.url} target="_blank" rel="noopener">Open the official page <Icon name="out" size={17} /></a>
            </div>
          )}
        </div>
      </div>
      <div className="act">
        <h2 id="act">Would you act on this answer?</h2>
        <div className="picks" role="group" aria-labelledby="act">
          {ANSWERS.map((answer) => (
            <button key={answer} aria-pressed={said[name] === answer} onClick={() => setSaid({ ...said, [name]: answer })}>{answer}</button>
          ))}
        </div>
        {Object.keys(said).length > 0 && (
          <>
            <dl className="mine">
              {Object.entries(said).map(([version, answer]) => <div key={version}><dt>{version}</dt><dd>{answer}</dd></div>)}
            </dl>
            <p className="small">
              {Object.keys(said).length === 1 ? "Now change a part and answer again." : "This is only you, so it proves nothing. It shows how the next study could work."}
            </p>
          </>
        )}
      </div>
    </>
  );
}
