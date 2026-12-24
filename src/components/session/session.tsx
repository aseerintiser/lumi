"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AFTER, BEFORE, FINDINGS, RECALL, SITUATION } from "@content/session";
import type { Proof } from "@/components/chat/talk";
import { Logo } from "@/components/logo";
import "@/components/chat/chat.css";
import "@/components/paper.css";
import "./session.css";
import { Lab } from "./lab";
import { Switch } from "./switch";
import { Then } from "./then";

const STEPS = [
  { id: "before", name: "Before", title: "Before you meet Lumi" },
  { id: "use", name: "Use Lumi", title: "Use Lumi 1.0" },
  { id: "after", name: "After", title: "How did it feel?" },
  { id: "found", name: "Findings", title: "What the students showed" },
  { id: "change", name: "Try the ideas", title: "Now change Lumi yourself" },
] as const;

const listen = (change: () => void) => {
  addEventListener("hashchange", change);
  return () => removeEventListener("hashchange", change);
};

/**
 * A visitor goes through the study in the same order as its students. The step is in the address, so "back" works.
 * What a visitor writes lives only in this component. It is never saved and never sent.
 */
export function Session({ question, proof, text, scene }: { question: string; proof: Proof | null; text: string; scene: React.ReactNode }) {
  const hash = useSyncExternalStore(listen, () => location.hash.slice(1), () => "");
  const at = STEPS.findIndex(({ id }) => id === hash);
  const step = STEPS[at];
  const next = STEPS[at + 1];
  const [researcher, setResearcher] = useState(false);
  const [notes, setNotes] = useState({ before: "", after: "" });
  const title = useRef<HTMLHeadingElement>(null);
  const seen = useRef(hash);

  useEffect(() => {
    if (seen.current === hash) return;
    seen.current = hash;
    scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [hash]);

  const why = (time: string, children: React.ReactNode) =>
    researcher && (
      <aside className="why" aria-label="Researcher view">
        <h2>Researcher view <span>{time}</span></h2>
        {children}
      </aside>
    );

  return (
    <div className="paper session">
      <header>
        <Link href="/" className="brand" aria-label="Lumi, to the chat"><Logo /></Link>
        <Link href="/study" className="back">Leave the study</Link>
      </header>

      {step && (
        <div className="where">
          <nav aria-label="Steps">
            <ol>
              {STEPS.map(({ id, name }, index) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={index === at ? "step" : undefined} className={index < at ? "done" : undefined}>
                    <span>{index + 1}</span>
                    <b>{name}</b>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      )}

      {!step && scene}

      <main key={hash} className={step ? `step ${step.id}` : "step intro"}>
        <h1 ref={title} tabIndex={-1}>{step?.title ?? "Step into the study"}</h1>
        {step && <Switch on={researcher} onChange={setResearcher} label="Researcher view" hint="Shows why each step was there" />}

        {!step && (
          <>
            <p className="lead">
              Fifteen international students helped to find out what makes an AI guide feel trustworthy. Now you can take their
              seat.
            </p>
            <p>
              You will see the real questions, use the first Lumi in one real situation, and find out what the students showed. It takes
              about three minutes, and you can skip anything.
            </p>
            <a className="forward" href="#before">Take a seat</a>
            <p className="small">
              This is a demonstration, not a new study. Nothing you write is saved or sent.
            </p>
          </>
        )}

        {step?.id === "before" && (
          <>
            <p className="lead">{RECALL}</p>
            <p>Never been a student in Finland? Think of any new place where you did not know the rules.</p>
            <h2>The three questions</h2>
            <Questions list={BEFORE} />
            <Note
              id="note-before"
              label="Your own answer to question 3, if you like"
              value={notes.before}
              onChange={(before) => setNotes({ ...notes, before })}
            />
            {why("About 3 minutes", (
              <ul>
                <li><b>Why look back?</b> Some students had lived here for years. Looking back brought the first weeks closer again.</li>
                <li><b>Why only three questions?</b> There were five in the two pilot sessions. People got tired, so two were cut.</li>
                <li><b>What came of it?</b> The students&apos; own words for trust came back in the last interview. Yours will too.</li>
              </ul>
            ))}
          </>
        )}

        {step?.id === "use" && (
          <>
            <Then note={why("About 5 minutes for each situation", (
              <ul>
                <li><b>Four situations:</b> housing, banking, healthcare and university support, always in this order.</li>
                <li><b>No help:</b> after about fifteen seconds of silence, the only question was “What are you thinking right now?”</li>
                <li><b>What was watched:</b> waiting before a click, reading something twice, and moments where the path felt thin or stopped.</li>
                <li><b>At the TOAS form,</b> one student said: “Finally, I do not have to go through all the hassle for finding this.” (P02)</li>
              </ul>
            ))}>
              <p>{SITUATION.context}</p>
              <p className="task"><b>Your task</b> {SITUATION.task}</p>
            </Then>
          </>
        )}

        {step?.id === "after" && (
          <>
            <p className="lead">Think of the screens you just saw.</p>
            {notes.before.trim() && (
              <blockquote className="yours">
                <p>{notes.before.trim()}</p>
                <footer>You, before you used Lumi</footer>
              </blockquote>
            )}
            <h2>The seven questions</h2>
            <Questions list={AFTER} />
            <Note
              id="note-after"
              label="Your own answer to question 5, if you like"
              value={notes.after}
              onChange={(after) => setNotes({ ...notes, after })}
            />
            {why("About 7 minutes", (
              <ul>
                <li><b>Why ask for moments?</b> “It was good” says little. One exact moment shows what made trust go up or down.</li>
                <li><b>Why seven?</b> There were twenty in the pilot sessions. Many asked almost the same thing.</li>
                <li><b>Right after:</b> the researcher wrote down first impressions within five minutes.</li>
              </ul>
            ))}
          </>
        )}

        {step?.id === "found" && (
          <>
            <p className="lead">
              In one session, Lumi 1.0 named a housing office called “Lalas”. It does not exist. The student clicked the link, and it did
              not work.
            </p>
            <p>That one moment, and many quieter ones, became seven findings. Each finding became one design principle.</p>
            <ol className="findings">
              {FINDINGS.map(({ quote, who, found, principle }) => (
                <li key={principle}>
                  <blockquote>
                    <p>“{quote}”</p>
                    <footer>{who}</footer>
                  </blockquote>
                  <div>
                    <p>{found}</p>
                    <p className="so"><span>Principle</span> <b>{principle}</b></p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="small">P02 means student number 2. The names are not known outside the study. All quotes are printed in the thesis.</p>
            {why("After the sessions", (
              <ul>
                <li><b>Method:</b> reflexive thematic analysis in six phases, from reading every transcript at least twice to naming seven themes.</li>
                <li><b>Looking for the opposite:</b> for each theme, the researcher searched for students who did not fit. P10 found gaps too, and still trusted Lumi.</li>
                <li><b>A limit:</b> one person designed Lumi, ran the sessions and did the analysis. That is why the failures of Lumi were treated as findings and not explained away.</li>
              </ul>
            ))}
          </>
        )}

        {step?.id === "change" && (
          <>
            <Lab question={question} text={text} proof={proof} />
            {why("The next study", (
              <ul>
                <li><b>Not tested yet:</b> the fifteen students saw only Lumi 1.0. They never saw these versions.</li>
                <li><b>What a real test needs:</b> many people, each version shown by chance, and some answers that are wrong on purpose.</li>
                <li><b>The real question:</b> not if people trust Lumi more, but if they trust it when it is right and doubt it when it is wrong.</li>
              </ul>
            ))}
            <h2>That was the study</h2>
            <p>Lumi 2.0 is an attempt to build all seven principles. Students have not tested it yet.</p>
            <p className="ends">
              <Link className="forward" href="/">Ask Lumi 2.0</Link>
              <Link href="/study">See the seven principles in Lumi 2.0</Link>
              <a href="https://urn.fi/URN:NBN:fi:tuni-202606087129">Read the thesis</a>
            </p>
          </>
        )}

        {step && (
          <p className="move">
            <a href={at ? `#${STEPS[at - 1]!.id}` : "#"}>Back</a>
            {next && <a className="forward" href={`#${next.id}`}>Next: {next.name}</a>}
          </p>
        )}
      </main>
    </div>
  );
}

function Questions({ list }: { list: string[] }) {
  return <ol className="questions">{list.map((question) => <li key={question}>{question}</li>)}</ol>;
}

function Note({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="write">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={3} maxLength={600} value={value} onChange={(event) => onChange(event.target.value)} aria-describedby={`${id}-stays`} />
      <p className="small" id={`${id}-stays`}>It stays on this page and is gone when you close it.</p>
    </div>
  );
}
