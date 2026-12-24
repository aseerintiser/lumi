import { contacts, questions } from "@content/answers";
import { cities, cityById } from "@content/cities";
import { Icon } from "@/components/icons";
import type { Situation } from "@/lib/reply/types";
import type { soFar, View } from "./talk";

type Props = {
  view: View;
  last: boolean;
  situation: Situation;
  list: ReturnType<typeof soFar>;
  onChoose: (change: Partial<Situation>) => void;
  onAsk: (id: string) => void;
};

/** What stands under a reply: choices, a form, a person to call, or the list of what we know. */
export function Extra({ view, last, situation, list, onChoose, onAsk }: Props) {
  const contact = situation.city ? contacts[situation.city] : undefined;
  const form = contact && <Go href={contact.form[situation.coming ?? "alone"]}>Open the {cityById(situation.city)?.office.short} form</Go>;
  const call = contact && (
    <a className="link" href={`tel:${contact.tel}`}>
      <Icon name="phone" size={19} />
      Call {cityById(situation.city)?.office.short}, {contact.phone}
    </a>
  );

  switch (view.extra) {
    case "cities":
      return last ? (
        <div className="choices" role="group" aria-label="Your city">
          {cities.map(({ id, name }) => (
            <button key={id} onClick={() => onChoose({ city: id })}>{name}</button>
          ))}
        </div>
      ) : null;
    case "coming":
      return last ? (
        <div className="choices" role="group" aria-label="Who is coming">
          <button onClick={() => onChoose({ coming: "alone" })}>I am coming alone</button>
          <button onClick={() => onChoose({ coming: "family" })}>With my family</button>
        </div>
      ) : null;
    case "office": {
      const office = cityById(view.office)!.office;
      return <div className="proof"><Go href={office.url}>Open the {office.short} website</Go></div>;
    }
    case "guide":
      return <div className="proof"><Go href={view.place?.url ?? "https://www.infofinland.fi/en"}>Open {view.place?.name ?? "InfoFinland, the official guide"}</Go></div>;
    case "form":
      return <div className="proof">{form}</div>;
    case "people":
      if (!contact) return null;
      if (!last) return call;
      return (
        <div className="card people">
          <div className="source">
            <span className="tag">{cityById(situation.city)?.office.short}</span>
            <span>Housing office in {cityById(situation.city)?.name}</span>
          </div>
          <a href={`tel:${contact.tel}`}><Icon name="phone" /><span><b>{contact.phone}</b>{contact.phoneHours}</span></a>
          <a href={`mailto:${contact.email}`}><Icon name="mail" /><span><b>{contact.email}</b>Email</span></a>
          <a href={contact.page} target="_blank" rel="noopener"><Icon name="pin" /><span><b>{contact.address}</b>{contact.addressHours}</span></a>
        </div>
      );
    case "urgent":
      return (
        <div className="card people">
          <a href="tel:112"><Icon name="phone" /><span><b>112</b>Emergency, when someone is in danger</span></a>
          <a href="tel:116117"><Icon name="phone" /><span><b>116 117</b>Medical Helpline, free, day and night</span></a>
        </div>
      );
    case "sofar":
      return (
        <>
          <ul className="sofar">
            {list.map(({ id, label, note, asked }) => (
              <li key={id}>
                <Icon name={note ? "check" : "ring"} size={22} />
                <span>
                  <small>{note ? label : asked ? "No clear official answer, ask the office" : "Not asked yet"}</small>
                  {note || asked ? <b>{note ?? label}</b> : <button onClick={() => onAsk(id)}>{questions[id]}</button>}
                </span>
              </li>
            ))}
          </ul>
          <div className="proof">{form}{call}</div>
        </>
      );
    default:
      return null;
  }
}

function Go({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="go" href={href} target="_blank" rel="noopener">
      <span>{children}</span>
      <Icon name="out" size={21} />
    </a>
  );
}
