"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { meansReady, questions } from "@content/answers";
import { cityById, cityIn } from "@content/cities";
import { type Contact, contacts } from "@content/contacts";
import { Icon } from "@/components/icons";
import { SmallLantern } from "@/components/lantern";
import { Logo } from "@/components/logo";
import { RECENT } from "@/lib/reply/memory";
import { withoutHealth } from "@/lib/reply/private";
import { isUrgent } from "@/lib/reply/urgent";
import type { Message, Reply, Situation, Steps } from "@/lib/reply/types";
import { Check } from "./check";
import { Extra } from "./extra";
import { HowChecked } from "./how-checked";
import { Menu } from "./menu";
import { comingLabel, type Entry, isExchange, nextQuestions, type Page, type Proof, sayReady, sayReply, soFar, type View } from "./talk";
import "./chat.css";
import { bare, Official, Two, Words } from "./words";

/** On the first screen, one or two words are enough. */
const short: Record<string, string> = { room: "Student homes", bank: "Bank account", health: "Healthcare", stress: "I feel stressed" };

const KEPT = "lumi-chat";
type Kept = { entries: Entry[]; situation: Situation };

const read = <T,>(name: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(name) ?? "null") as T | null;
  } catch {
    return null;
  }
};

export function Chat({ page, scene }: { page: Page; scene: React.ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [situation, setSituation] = useState<Situation>({ city: null, coming: null });
  /** A question that waits until we know the city, or if the person comes alone. */
  const [waiting, setWaiting] = useState<{ id?: string; text?: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [keeps, setKeeps] = useState(false);
  const [open, setOpen] = useState<{ entry: number; proof: number } | { entry: number; how: true } | null>(null);
  /** The free messages of today are used up. */
  const [off, setOff] = useState(false);
  const [heard, setHeard] = useState("");
  const leaving = useRef(false);
  const log = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const started = entries.length > 0;

  // A link from the study page opens one answer. Otherwise: a chat the person chose to keep on this device.
  useEffect(() => {
    const show = new URLSearchParams(location.search).get("show");
    if (show && questions[show]) {
      history.replaceState(null, "", "/");
      const now: Situation = { city: "tampere", coming: "alone" };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address can only be read after the page has loaded
      setSituation(now);
      const view = sayReady(show, now, page);
      if (view) setEntries([{ type: "you", text: questions[show] }, { type: "lumi", view }]);
      return;
    }
    const kept = read<Kept>(KEPT);
    if (!kept?.entries?.length) return;
     
    setEntries(kept.entries.filter(({ type }) => type !== "wait"));
    setSituation(kept.situation);
    setKeeps(true);
  }, [page]);

  useEffect(() => {
    if (!keeps || busy) return;
    try {
      localStorage.setItem(KEPT, JSON.stringify({ entries, situation } satisfies Kept));
    } catch {
      // The device has no room or does not allow it. The chat still works.
    }
  }, [keeps, busy, entries, situation]);

  // The newest question goes to the top, so its answer has the whole screen.
  const count = entries.length;
  useEffect(() => {
    const thread = log.current;
    const last = [...(thread?.querySelectorAll<HTMLElement>(".you") ?? [])].at(-1);
    if (thread) thread.scrollTop = last ? last.offsetTop - thread.offsetTop - 10 : 0;
    // The tapped button is gone now, so a keyboard goes on from the conversation, not from the top of the page.
    if (thread && last && document.activeElement === document.body) thread.focus({ preventScroll: true });
  }, [count, busy]);

  const say = (view: View, before: Entry[]) => {
    setEntries([...before, { type: "lumi", view }]);
    setHeard(`Lumi: ${bare(view.text)} ${view.proofs[0] ? `Official text: ${bare(view.proofs[0].sentence)}` : ""}`);
  };

  /** Answers a ready question, or asks what is missing first. */
  function tell(id: string, now: Situation, before: Entry[], typed?: string) {
    const view = sayReady(id, now, page, isExchange(before));
    if (!view) return void ask(typed ?? questions[id]!, now, before);
    setWaiting(view.extra === "cities" || view.extra === "coming" ? { id, text: typed } : null);
    say(view, before);
  }

  /** Sends a typed question to the server. */
  async function ask(text: string, now: Situation, before: Entry[]) {
    setBusy(true);
    setEntries([...before, { type: "wait", text: "Reading official pages" }]);
    setHeard("Lumi is reading official pages");
    const messages = before.flatMap((entry): Message[] => {
      if (entry.type === "you") return [{ from: "person", text: entry.text }];
      return entry.type === "lumi" && !entry.past ? [{ from: "lumi", text: bare(entry.view.text).slice(0, 800) }] : [];
    });
    if (messages.at(-1)?.from !== "person") messages.push({ from: "person", text });
    // A question about health reaches this point only when it has no ready answer. The server then answers it without AI.
    const safe = [...withoutHealth(messages.slice(0, -1)), messages.at(-1)!];
    let answer: { reply: Reply; situation?: Situation; steps?: Steps } = { reply: { kind: "unavailable" } };
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...safe.slice(0, -RECENT).filter(({ from }) => from === "person").slice(-40), ...safe.slice(-RECENT)], ...now }),
      });
      if (response.ok) answer = await response.json();
    } catch {
      // No connection. The ready questions still work.
    }
    const known = answer.situation ?? now;
    setSituation(known);
    setBusy(false);
    setOff(answer.reply.kind === "limit");
    setWaiting(answer.reply.kind === "which-city" ? { text } : null);
    say(sayReply(answer.reply, answer.steps, known, page, text), before);
  }

  function send(text: string, id?: string) {
    const said = text.trim();
    if (!said || busy || leaving.current) return;
    // The first question: Lumi walks from the opening scene to the side of the answer.
    if (started || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) reply(said, id);
    else {
      // A second press of Enter in this moment must not ask twice.
      leaving.current = true;
      const walk = document.startViewTransition(() => {
        flushSync(() => reply(said, id));
        leaving.current = false;
      });
      walk.ready.catch(() => undefined);
    }
  }

  function reply(said: string, id?: string) {
    setDraft("");
    const before: Entry[] = [...entries, { type: "you", text: said }];
    setEntries(before);
    // Danger and sudden illness never leave this device. The numbers come at once.
    if (isUrgent(said)) return say(sayReply({ kind: "urgent" }, undefined, situation, page), before);
    const city = cityIn(said);
    const now = city ? { ...situation, city: city.id } : situation;
    if (city) setSituation(now);
    // "Tampere" alone is the answer to our question about the city.
    if (city && waiting && said.split(/\s+/).length < 6) return again(now, before);
    const ready = id ?? meansReady(said);
    if (ready === "sure") {
      const last = entries.findLast((entry) => entry.type === "lumi" && !entry.past && entry.checked !== "no" && entry.view.proofs.length > 0);
      if (last?.type === "lumi") {
        const again = "This is what the official page says. You can compare it yourself. ";
        return say({ ...last.view, text: again + last.view.text.replace(again, "") }, before);
      }
      return tell("trust", now, before);
    }
    if (ready) tell(ready, now, before, id ? undefined : said);
    else void ask(said, now, before);
  }

  /** Goes on with the question that was waiting. */
  function again(now: Situation, before: Entry[]) {
    if (waiting?.id) tell(waiting.id, now, before, waiting.text);
    else if (waiting?.text) void ask(waiting.text, now, before);
    else tell("room", now, before);
  }

  function choose(change: Partial<Situation>) {
    const now = { ...situation, ...change };
    setSituation(now);
    const label = change.city ? (cityById(change.city)?.name ?? "") : comingLabel[change.coming!];
    const before: Entry[] = [...entries, { type: "you", text: label }];
    setEntries(before);
    again(now, before);
  }

  /** Changes the situation later. Answers that no longer fit are marked, and the last one is given again. */
  function change(now: Situation) {
    if (now.city === situation.city && now.coming === situation.coming) return;
    setSituation(now);
    let last: string | undefined;
    const marked = entries.map((entry): Entry => {
      if (entry.type !== "lumi" || entry.past || !entry.view.proofs.length) return entry;
      const { ready } = entry.view;
      const same = ready && sayReady(ready, now, page, isExchange(entries))?.text === entry.view.text;
      if (same) return entry;
      if (ready) last = ready;
      return { ...entry, past: ready ? "Not for you now" : "Asked before you changed this" };
    });
    const who = [cityById(now.city)?.name, now.coming && comingLabel[now.coming].toLowerCase().replace("i am ", "")].filter(Boolean).join(", ");
    const before: Entry[] = [...marked, { type: "note", text: `You changed this to: ${who}. Answers that no longer fit are marked.` }];
    setEntries(before);
    if (last) tell(last, now, [...before, { type: "you", text: questions[last]! }]);
  }

  /** The first proof belongs to the answer itself. A "no" to an extra fact takes back only that fact. */
  const mark = (index: number, proof: number, checked: "yes" | "no") => {
    setEntries(
      entries.map((entry, at) => {
        if (at !== index || entry.type !== "lumi") return entry;
        return proof ? { ...entry, marks: { ...entry.marks, [proof]: checked } } : { ...entry, checked };
      }),
    );
    setHeard(checked === "yes" ? "You checked this" : "Lumi took this back");
    void fetch("/api/checked", { method: "POST", body: checked }).catch(() => undefined);
  };

  const restart = () => {
    setEntries([]);
    setSituation({ city: null, coming: null });
    setWaiting(null);
    if (keeps) keep(false);
  };

  const keep = (yes: boolean) => {
    setKeeps(yes);
    if (yes) return;
    try {
      localStorage.removeItem(KEPT);
    } catch {
      // Nothing was kept.
    }
  };

  const newest = entries.findLastIndex(({ type }) => type === "lumi");
  const next = busy ? [] : nextQuestions(entries, situation, page, started ? 3 : 4);
  const opened = open && entries[open.entry]?.type === "lumi" ? (entries[open.entry] as Extract<Entry, { type: "lumi" }>) : null;

  return (
    <div className={started ? "app" : "app start"}>
      <header className="bar">
        <button className="brand" onClick={restart} aria-label="Lumi, start again" disabled={!started}>
          <Logo />
        </button>
        <span className="ai">
          AI guide<span>, not official</span>
        </span>
        <Menu situation={situation} onSituation={change} onAsk={(id) => send(questions[id]!, id)} onRestart={restart} keeps={keeps} onKeep={keep} started={started} />
      </header>

      <main ref={log} className="log" tabIndex={0} aria-label="Conversation">
        {started ? <h1 className="hidden">Chat with Lumi</h1> : scene}
        {entries.map((entry, index) => {
          if (entry.type === "you")
            return (
              <p key={index} className="you">
                <span className="hidden">You: </span>
                {entry.text}
              </p>
            );
          if (entry.type === "note") return <p key={index} className="note">{entry.text}</p>;
          if (entry.type === "wait")
            return (
              <div key={index} className="reply busy">
                <div className="status">
                  <SmallLantern height={40} look="away" />
                  <span>{entry.text}</span>
                </div>
              </div>
            );
          return (
            <Answer
              key={index}
              entry={entry}
              last={index === newest}
              contact={situation.city ? contacts[situation.city] : undefined}
              onCheck={(proof) => setOpen({ entry: index, proof })}
              onHow={() => setOpen({ entry: index, how: true })}
            >
              {entry.view.extra && !entry.past && entry.checked !== "no" && (
                <Extra
                  view={entry.view}
                  last={index === newest}
                  situation={situation}
                  list={entry.view.extra === "sofar" ? soFar(entries, situation, page) : []}
                  onChoose={choose}
                  onAsk={(id) => send(questions[id]!, id)}
                />
              )}
            </Answer>
          );
        })}
      </main>

      <section className="dock" aria-label="Your question">
        {next.length > 0 && (
          <div className="next">
            {next.map((id) => (
              <button key={id} onClick={() => send(questions[id]!, id)}>{(!started && short[id]) || questions[id]}</button>
            ))}
          </div>
        )}
        <form
          className="box"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
        >
          <label className="hidden" htmlFor="question">Your question</label>
          <input
            id="question"
            ref={input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={300}
            autoComplete="off"
            disabled={off}
            placeholder={off ? "Tap a question above" : "Ask about life in Finland"}
          />
          <button aria-label="Send" disabled={busy || off}>
            <Icon name="up" size={22} />
          </button>
        </form>
        <p className="fine">
          {off ? <b>Typing works again tomorrow. The questions above still work.</b> : "Leave out private health details. An AI reads this."} <a href="/privacy">Privacy</a>
        </p>
      </section>

      {opened && open && "proof" in open && (
        <Check
          said={opened.view.two ? opened.view.text : (opened.view.proofs[open.proof]!.text ?? "")}
          proof={opened.view.proofs[open.proof]!}
          two={opened.view.two}
          city={situation.city}
          onClose={() => setOpen(null)}
          onMark={(answer: "yes" | "no") => {
            mark(open.entry, open.proof, answer);
            setOpen(null);
          }}
        />
      )}
      {opened && open && "how" in open && <HowChecked view={opened.view} readAt={page.readAt} onClose={() => setOpen(null)} />}
      <div className="hidden" aria-live="polite">{heard}</div>
    </div>
  );
}

function Answer({
  entry: { view, checked, marks, past },
  last,
  contact,
  onCheck,
  onHow,
  children,
}: {
  entry: Extract<Entry, { type: "lumi" }>;
  last: boolean;
  contact?: Contact;
  onCheck: (proof: number) => void;
  onHow: () => void;
  children: React.ReactNode;
}) {
  const back = checked === "no";
  const none = view.lamp === "none" || back;
  const [first, ...rest] = view.proofs;
  return (
    <article className={last ? "reply last" : "reply"}>
      {last && (
        <div className="status">
          <SmallLantern height={40} on={!none} look={none ? "down" : "you"} />
          {(back || view.status) && <span><Words text={back ? "Taken back" : view.status!} /></span>}
        </div>
      )}
      {past && <span className="past">{past}</span>}
      <p className="said">
        <span className="hidden">Lumi{none ? ", no official answer" : ""}: </span>
        {back ? "Thank you for checking. Do not use this answer. A person at the housing office can tell you what is right." : <Words text={view.text} />}
      </p>
      {!past && !back && view.two && first && (
        <Card proof={first} title="Two pages disagree" last={last}>
          <Two amounts={view.two} />
          <div className="acts">
            <CheckLink checked={checked} label="See it on the page" onClick={() => onCheck(0)} />
            {contact && <a className="link" href={`tel:${contact.tel}`}><Icon name="phone" size={19} />Call {first.institution}, {contact.phone}</a>}
          </div>
        </Card>
      )}
      {!past && !back && !view.two && first && (
        <Card proof={first} last={last} onOpen={() => onCheck(0)} checked={checked}>
          <p className={first.sentence.length > 110 ? "official long" : "official"}><Official sentence={first.sentence} /></p>
          <CheckLink checked={checked} label="Check it on the page" onClick={() => onCheck(0)} />
        </Card>
      )}
      {/* Only the main answer has a card. The proof of every extra fact is one tap away. */}
      {!past && !back && !view.two && rest.length > 0 && (
        <ul className="more">
          {rest.map((proof, index) => {
            const said = marks?.[index + 1];
            if (said === "no") return <li key={index}><p>You took one fact back. Do not use it.</p></li>;
            return (
              <li key={index}>
                {proof.text ? <p><Words text={proof.text} /></p> : <p className="official"><Official sentence={proof.sentence} /></p>}
                <button className="old" onClick={() => onCheck(index + 1)}>
                  <Icon name={said ? "check" : "find"} size={17} />
                  {said ? "You checked this" : proof.text ? `See the ${proof.institution} sentence` : `See it on the ${proof.institution} page`}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {last && view.question && !back && <p className="asks">{view.question}</p>}
      {children}
      {last && !past && (view.steps || view.ready) && (
        <button className="how" onClick={onHow}>
          <Icon name="steps" size={18} />
          How Lumi checked this
        </button>
      )}
    </article>
  );
}

/** The newest answer shows the official sentence. Older ones keep a short link to it, so the thread stays calm. */
function Card({ proof, title, last, checked, onOpen, children }: { proof: Proof; title?: string; last: boolean; checked?: "yes" | "no"; onOpen?: () => void; children: React.ReactNode }) {
  if (!last)
    return onOpen ? (
      <button className="old" onClick={onOpen}>
        <Icon name={checked ? "check" : "find"} size={17} />
        {checked ? "You checked this" : `See the ${proof.institution} sentence`}
      </button>
    ) : null;
  return (
    <div className="card">
      <div className="source">
        <span className="tag">{proof.institution}</span>
        <span>{title ?? proof.title}</span>
      </div>
      {children}
    </div>
  );
}

function CheckLink({ checked, label, onClick }: { checked?: "yes" | "no"; label: string; onClick: () => void }) {
  return (
    <button className={checked ? "link done" : "link"} onClick={onClick}>
      <Icon name={checked ? "check" : "find"} size={19} />
      {checked ? "You checked this" : label}
    </button>
  );
}
