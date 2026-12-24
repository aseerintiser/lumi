import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import one from "../../../public/study/then-1.webp";
import two from "../../../public/study/then-2.webp";
import three from "../../../public/study/then-3.webp";
import four from "../../../public/study/then-4.webp";

/** Real screens of Lumi 1.0. The part to tap lies over the same button in the picture, in percent of the screen. */
const SCREENS: { picture: StaticImageData; alt: string; tap?: { name: string; box: [number, number, number, number] } }[] = [
  {
    picture: one,
    alt: "The first screen of Lumi 1.0. It says: Your guide to student life in Finland. Topics to choose: Student housing, Healthcare in Finland, Working while studying.",
    tap: { name: "Student housing", box: [3.08, 54.9, 93.85, 10] },
  },
  {
    picture: two,
    alt: "Lumi 1.0 says that non-profit organizations in each city offer student housing. Cities to choose: Helsinki, Tampere, Turku, Oulu.",
    tap: { name: "Tampere", box: [22.94, 80.77, 19.58, 3.85] },
  },
  {
    picture: three,
    alt: "Lumi 1.0 names two organizations in Tampere, TOAS and POAS, with a short list under each.",
    tap: { name: "How do I apply for housing?", box: [3.08, 76.15, 47.64, 3.85] },
  },
  {
    picture: four,
    alt: "Lumi 1.0 lists five steps: find the student housing provider, create an account, submit a housing application, wait for a housing offer, accept and sign the rental agreement.",
  },
];

export function Then({ children, note }: { children: React.ReactNode; note: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const told = useRef<HTMLDivElement>(null);
  const { picture, alt, tap } = SCREENS[at]!;
  // After the last tap there is no button left, so a keyboard goes on from the question.
  const go = (to: number) => {
    setAt(to);
    if (!SCREENS[to]!.tap) told.current?.focus({ preventScroll: true });
  };
  return (
    <div className="then-now">
      <div className="situation-card">{children}</div>
      <figure>
        <div className="phone">
          <Image src={picture} alt={alt} sizes="300px" priority />
          {tap && (
            <button
              className={at % 2 ? "tap odd" : "tap"}
              aria-label={tap.name}
              style={{ left: `${tap.box[0]}%`, top: `${tap.box[1]}%`, width: `${tap.box[2]}%`, height: `${tap.box[3]}%` }}
              onClick={() => go(at + 1)}
            />
          )}
        </div>
      </figure>
      <div className="do" ref={told} tabIndex={-1}>
        <p aria-live="polite">
          {tap ? <>Choose <b>{tap.name}</b> on the screen.</> : <>You have an answer: five steps. <b>Would you act on it?</b> Keep that feeling for the next step.</>}
        </p>
        {at > 0 && <button className="again" onClick={() => go(0)}>Start this situation again</button>}
        <p className="small">These are real screens of Lumi 1.0, the study version. Some facts are old, so do not use them as advice.</p>
      </div>
      {note}
    </div>
  );
}
