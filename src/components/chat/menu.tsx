import { useEffect, useRef, useState } from "react";
import type { Coming } from "@content/answers";
import { cities, cityById } from "@content/cities";
import { Icon } from "@/components/icons";
import type { Situation } from "@/lib/reply/types";

type Props = {
  situation: Situation;
  started: boolean;
  keeps: boolean;
  onSituation: (now: Situation) => void;
  onAsk: (id: string) => void;
  onRestart: () => void;
  onKeep: (yes: boolean) => void;
};

const THEMES = [["auto", "Device"], ["light", "Light"], ["dark", "Dark"]] as const;

function colour(choice: string) {
  const page = document.documentElement.dataset;
  page.choice = choice;
  page.theme = choice === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : choice;
  try {
    localStorage.setItem("lumi-theme", choice);
  } catch {
    // The choice then holds until the page closes.
  }
}

export function Menu({ situation, started, keeps, onSituation, onAsk, onRestart, onKeep }: Props) {
  const [open, setOpen] = useState<"menu" | "you" | null>(null);
  const [theme, setTheme] = useState("auto");
  const box = useRef<HTMLDivElement>(null);
  const { city, coming } = situation;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the chosen colours live on the device
    setTheme(document.documentElement.dataset.choice ?? "auto");
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, [open]);

  const pick = (choice: string) => {
    setTheme(choice);
    colour(choice);
  };
  const go = (action: () => void) => () => {
    setOpen(null);
    action();
  };

  return (
    <div className="tools" ref={box}>
      {city && (
        <button className="situation" aria-expanded={open === "you"} onClick={() => setOpen(open === "you" ? null : "you")}>
          <span>
            {cityById(city)?.name}
            {coming && <span className="with">, {{ alone: "alone", family: "with family" }[coming]}</span>}
          </span>
          <Icon name="down" size={17} />
          <span className="hidden">, change</span>
        </button>
      )}
      <button className="dots" aria-expanded={open === "menu"} onClick={() => setOpen(open === "menu" ? null : "menu")}>
        <Icon name="dots" size={22} weight={3.4} />
        <span className="hidden">Menu</span>
      </button>

      {open === "you" && (
        <div className="panel">
          <p id="who">Who is coming</p>
          <div className="pair" role="group" aria-labelledby="who">
            {(["alone", "family"] as Coming[]).map((one) => (
              <button key={one} aria-pressed={coming === one} onClick={go(() => onSituation({ city, coming: one }))}>
                {one === "alone" ? "Only me" : "Family"}
              </button>
            ))}
          </div>
          <label htmlFor="city">Your city</label>
          <select id="city" value={city ?? ""} onChange={(event) => go(() => onSituation({ coming, city: event.target.value }))()}>
            {cities.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
      )}

      {open === "menu" && (
        <div className="panel">
          <p id="colours">Colours</p>
          <div className="three" role="group" aria-labelledby="colours">
            {THEMES.map(([id, name]) => <button key={id} aria-pressed={theme === id} onClick={() => pick(id)}>{name}</button>)}
          </div>
          {started && <button onClick={go(() => onAsk("sofar"))}>What do I know so far?</button>}
          <button onClick={go(() => onAsk("person"))}>Talk to a person</button>
          {started && <button aria-pressed={keeps} onClick={() => onKeep(!keeps)}>Keep this chat on this device<i>{keeps ? "On" : "Off"}</i></button>}
          {started && <button onClick={go(onRestart)}>Start again</button>}
          <a href="/how">How Lumi works</a>
          <a href="/study">The study behind Lumi</a>
          <a href="/privacy">Privacy</a>
          <p>In danger, call <a href="tel:112">112</a>. Medical Helpline <a href="tel:116117" className="whole">116 117</a>.</p>
        </div>
      )}
    </div>
  );
}
