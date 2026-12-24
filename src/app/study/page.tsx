import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Paper } from "@/components/paper";
import after from "../../../public/study/lumi-2.webp";
import before from "../../../public/study/lumi-1.webp";

export const metadata: Metadata = {
  title: "The study behind Lumi",
  description: "What 15 international students showed about trust in an AI guide, and how each lesson shaped Lumi.",
};

const PRINCIPLES: { name: string; meaning: string; now: string; show?: string; see?: string }[] = [
  {
    name: "Source-anchored",
    meaning: "Every claim leads to a named authority.",
    now: "The official sentence sits under the answer, with the words that matter marked.",
    show: "when",
    see: "See an answer",
  },
  {
    name: "Structurally minimal",
    meaning: "Calm and easy to scan.",
    now: "One answer at a time, with the key fact in bold. Older answers become small.",
  },
  {
    name: "Scope-stated",
    meaning: "Honest about what it covers.",
    now: "Lumi says that it is an AI, asks for your city, and names the right office when it has no answer.",
  },
  {
    name: "Verification-supporting",
    meaning: "Made for people who double-check.",
    now: "“Check it on the page” shows the sentence, and you decide if Lumi was right. A “no” takes the answer back.",
    show: "bed",
    see: "Check one yourself",
  },
  {
    name: "Hallucination-conservative",
    meaning: "Fails safely, not confidently.",
    now: "Two pages of the same office give different prices. Lumi shows both and does not choose.",
    show: "top",
    see: "See the two prices",
  },
  {
    name: "Vulnerability-aware",
    meaning: "Careful about who is asking, and why.",
    now: "No AI reads messages about health or danger. Lumi shows who to call, and asks if you come alone or with family.",
    show: "stress",
    see: "Tell Lumi it is stressful",
  },
  {
    name: "Action-closing",
    meaning: "Helps you do the next thing.",
    now: "The talk ends with the real form or a person to call, not only with information.",
    show: "form",
    see: "Get the form",
  },
];

export default function Study() {
  return (
    <Paper
      title="The study behind Lumi"
      lead="Lumi began as a Master's thesis about trust. Fifteen international students used the first version and talked about how it felt."
    >
      <h2>What happened</h2>
      <p>
        All fifteen studied at Tampere University. The sessions were online and took about 35 minutes. Each student first
        talked about their own first months in Finland, then used Lumi 1.0 in four situations: housing, banking, healthcare
        and university support. An interview followed. The analysis used reflexive thematic analysis.
      </p>

      <div className="invite">
        <h3>Take the seat of a student</h3>
        <p>Go through the real questions and one real situation, then change Lumi yourself. It takes about three minutes.</p>
        <Link href="/study/step-in">Step into the study</Link>
      </div>

      <h2>What it showed</h2>
      <p>
        Trust grew slowly and could fall in one moment. In one session, Lumi 1.0 named a housing provider that does not
        exist. The student said their confidence dropped to about half, and the doubt stayed, even when the next answers were
        right.
      </p>
      <p>
        Many students also checked the answers somewhere else, and clear facts helped more than kind words. The thesis turned
        this into seven design principles. Lumi 2.0 is an attempt to build all seven.
      </p>

      <h2>The seven principles, in Lumi 2.0</h2>
      <dl className="rows">
        {PRINCIPLES.map(({ name, meaning, now, show, see }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <small>{meaning}</small>
              <br />
              {now}
              {show && (
                <>
                  <Link className="see" href={`/?show=${show}`}>{see}</Link>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <h2>Then and now</h2>
      <div className="then">
        <figure>
          <Image src={before} alt="Lumi 1.0 on a phone: a blue and green face, and a list of topics to choose from." sizes="(min-width: 640px) 360px, 45vw" />
          <figcaption>
            <b>Lumi 1.0, used in the study</b>
            It is <a href="https://tweak-big-44404856.figma.site">still online</a>, unchanged. Do
            not use it for real advice.
          </figcaption>
        </figure>
        <figure>
          <Image src={after} alt="Lumi 2.0 on a phone: a short answer, and under it the official sentence from TOAS with the key words marked." sizes="(min-width: 640px) 360px, 45vw" />
          <figcaption>
            <b>Lumi 2.0, built after the study</b>
            It shows the official words under each answer.
          </figcaption>
        </figure>
      </div>

      <h2>What this does not prove</h2>
      <p>
        <b>Students have not tested Lumi 2.0.</b> Nobody knows yet if they would trust it more, or if that trust would be better placed. The study was
        also small: fifteen people, one university, one prototype. The same person designed Lumi and studied it.
      </p>

      <h2>Read more</h2>
      <p>
        Md Aseer Intiser, <i>Affective Dimensions of Trust in Conversational AI: A Qualitative Study of International Students
        Navigating Public Services in Finland</i>. Master&apos;s thesis, Tampere University, 2026. Supervised by Thomas Olsson and
        Amir Pakpour Haji Agha. <a href="https://urn.fi/URN:NBN:fi:tuni-202606087129">Open the thesis</a>
      </p>
    </Paper>
  );
}
