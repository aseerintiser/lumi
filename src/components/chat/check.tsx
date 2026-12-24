import { useEffect, useRef } from "react";
import { contacts } from "@content/contacts";
import { Icon } from "@/components/icons";
import { Lantern } from "@/components/lantern";
import { Sheet } from "./sheet";
import type { Proof } from "./talk";
import { Official, Two, Words } from "./words";

type Props = {
  said: string;
  proof: Proof;
  two?: { amount: string; title: string }[];
  city: string | null;
  onClose: () => void;
  onMark: (answer: "yes" | "no") => void;
};

/** The person compares Lumi's words with the official ones. The page is dark, and Lumi's light lands on the sentence. */
export function Check({ said, proof, two, city, onClose, onMark }: Props) {
  const page = useRef<HTMLDivElement>(null);
  const contact = city ? contacts[city] : undefined;
  useLight(page);

  const text = (lit: boolean) => (
    <div className={lit ? "layer" : "layer dim"}>
      <h3>{two ? "Two official pages" : proof.title}</h3>
      <Bars widths={[92, 64]} />
      {!two && proof.heading && proof.heading !== proof.title && <h4>{proof.heading}</h4>}
      <div className="hit">
        {two ? <Two amounts={two} /> : <p className={proof.sentence.length > 110 ? "official long" : "official"}><Official sentence={proof.sentence} /></p>}
      </div>
      <Bars widths={[88, 95, 52, 90]} />
    </div>
  );

  return (
    <Sheet title="Check it yourself" onClose={onClose}>
      <div className="told">
        <small>{said ? "Lumi told you" : "Lumi used no own words here"}</small>
        <p>{said ? <Words text={said} /> : "This is only what the official page says."}</p>
      </div>
      <div className="page" ref={page}>
        <div aria-hidden="true">{text(false)}</div>
        <div className="lit">{text(true)}</div>
        <svg className="beam" aria-hidden="true">
          <defs>
            <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#FFC65C" stopOpacity=".5" />
              <stop offset="1" stopColor="#FFC65C" stopOpacity=".04" />
            </linearGradient>
          </defs>
          <polygon fill="url(#beam)" />
        </svg>
        <div className="lamp"><Lantern height={92} look="up" /></div>
        <a className="real" href={proof.url} target="_blank" rel="noopener">
          Open the real page <Icon name="out" size={17} />
        </a>
      </div>
      <div className="ask">
        {two && contact ? (
          <>
            <p>The housing office has to tell you which one is right.</p>
            <div><a className="go" href={`tel:${contact.tel}`}><Icon name="phone" />Call {contact.phone}</a></div>
          </>
        ) : said ? (
          <>
            <p>Do they say the same thing?</p>
            <div>
              <button className="go" onClick={() => onMark("yes")}><Icon name="check" weight={2.8} />Yes</button>
              <button className="go second" onClick={() => onMark("no")}>No</button>
            </div>
          </>
        ) : (
          <div><button className="go" onClick={onClose}>Close</button></div>
        )}
      </div>
    </Sheet>
  );
}

const Bars = ({ widths }: { widths: number[] }) => (
  <div className="bars" aria-hidden="true">{widths.map((width, index) => <i key={index} style={{ width: `${width}%` }} />)}</div>
);

/** Moves the light from the lantern to the sentence. With reduced motion it is there at once. */
function useLight(page: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const box = page.current;
    if (!box) return;
    const lit = box.querySelector<HTMLElement>(".lit")!;
    const beam = box.querySelector("polygon")!;
    const lamp = box.querySelector(".lamp")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;

    /** Draws one moment. It measures again each time, so a closing keyboard or a late font moves the goal, not the start. */
    const draw = (time: number) => {
      const outer = box.getBoundingClientRect();
      const hit = lit.querySelector(".hit")!.getBoundingClientRect();
      const lantern = lamp.getBoundingClientRect();
      const big = innerWidth > 899;
      const to = {
        x: hit.left - outer.left + hit.width / 2,
        y: hit.top - outer.top + hit.height / 2 - 10,
        rx: hit.width * 0.72 + (big ? 110 : 90),
        ry: hit.height * 0.64 + (big ? 84 : 46),
      };
      const from = { x: outer.width * 0.12, y: to.y - to.ry * 0.55, rx: 50, ry: 32 };
      const x = lantern.left - outer.left + lantern.width / 2;
      const y = lantern.top - outer.top + lantern.height * 0.3;
      const part = still ? 1 : Math.min(1, Math.max(0, (time - start) / 760));
      const ease = part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2;
      const at = (name: keyof typeof to) => from[name] + (to[name] - from[name]) * ease;
      const mask = `radial-gradient(${at("rx")}px ${at("ry")}px at ${at("x")}px ${at("y")}px,#000 78%,transparent 100%)`;
      lit.style.maskImage = mask;
      lit.style.setProperty("-webkit-mask-image", mask);
      const [left, right] = [at("x") - at("rx") * 0.82, at("x") + at("rx") * 0.82];
      beam.setAttribute("points", `${x - 4},${y} ${left},${at("y")} ${right},${at("y")} ${x + 4},${y}`);
      beam.style.opacity = at("y") + at("ry") * 0.6 > y ? "0" : "0.8";
      if (part < 1) frame = requestAnimationFrame(draw);
    };
    const again = () => {
      cancelAnimationFrame(frame);
      draw(performance.now());
    };

    again();
    addEventListener("resize", again);
    void document.fonts.ready.then(again);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", again);
    };
  }, [page]);
}
