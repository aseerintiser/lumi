import Link from "next/link";
import { Logo } from "./logo";
import "./paper.css";

/** The calm page behind the chat: one column, one idea after the other. */
export function Paper({ title, lead, children }: { title: string; lead: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="paper">
      <header>
        <Link href="/" className="brand" aria-label="Lumi, to the chat">
          <Logo />
        </Link>
        <Link href="/" className="back">Back to the chat</Link>
      </header>
      <main>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {children}
      </main>
      <footer>
        <nav aria-label="About Lumi">
          <Link href="/how">How Lumi works</Link>
          <Link href="/study">The study behind Lumi</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="https://github.com/aseerintiser/lumi">Code</a>
        </nav>
        <p>
          Research prototype. Not an official service. Designed by <a href="https://aseer.design">Md Aseer Intiser</a>, built
          with Claude as an AI pair programmer.
        </p>
      </footer>
    </div>
  );
}
