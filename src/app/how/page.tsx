import type { Metadata } from "next";
import { cities } from "@content/cities";
import { sources } from "@content/sources";
import "@/components/steps.css";
import { Paper } from "@/components/paper";
import { pageState } from "@/lib/page-state";
import { readAt } from "@/lib/day";

export const metadata: Metadata = { title: "How Lumi works" };

export default async function How() {
  const state = await pageState();
  const read = readAt(state.readAt);
  const places = [{ id: "finland", name: "All of Finland" }, ...cities.filter(({ id }) => id !== "other")].map(({ id, name }) => ({ name, pages: sources.filter(({ place }) => place === id) }));
  return (
    <Paper
      title="How Lumi works"
      lead="An AI writes the reply, but it is not trusted on its own. Every fact must match a sentence on an official page, and you see that sentence."
    >
      <h2>From your question to the answer</h2>
      <ol className="steps">
        <li>
          <h3>Lumi reads the official pages at night</h3>
          <p>
            It keeps the text in its own database, split into short passages. It follows the rules each site sets for robots
            and never goes around a block.
          </p>
        </li>
        <li>
          <h3>It looks for the right passages</h3>
          <p>Your question is compared with that text in two ways: by its words, and by its meaning. So “What do I pay before I move in?” can find “security fee”. Only pages about your city, or about all of Finland, can be used.</p>
        </li>
        <li>
          <h3>An AI writes a draft</h3>
          <p>It sees only those passages, and it must name one official sentence for each fact.</p>
        </li>
        <li>
          <h3>Plain code compares the two</h3>
          <p>
            The sentence must be on the page, word for word. Numbers, dates and strong words such as “must” have to match. A
            fact that fails is removed.
          </p>
        </li>
        <li>
          <h3>A second AI reads it again</h3>
          <p>
            It comes from another company and answers one question: do these two sentences mean the same? If not, you see only
            the official sentence.
          </p>
        </li>
      </ol>
      <p>Tap “How Lumi checked this” under any answer to see these steps for your own question.</p>

      <h2>Why the code is needed</h2>
      <p>
        In a test, the AI wrote that you should apply “at least one month before” you need the home. The page says “at the
        earliest one month before”. That is the opposite, and a student could lose a room because of it. Lumi now stops this
        kind of mistake.
      </p>

      <h2>Health and danger</h2>
      <p>
        No AI reads a message with words about health or danger. Lumi shows the emergency numbers or the student health
        service at once. A word list always misses some messages, so the numbers are also in the menu.
      </p>

      <h2>What Lumi cannot do</h2>
      <ul>
        <li>It can still be wrong. No check is perfect, so read the official sentence before you pay or sign.</li>
        <li>It knows the student housing offices in ten cities. It does not know homes from private landlords.</li>
        <li>It cannot see your application, and it does not decide anything.</li>
        <li>On a busy day the free AI messages can run out. The ready questions always work.</li>
      </ul>

      <h2>The pages it reads</h2>
      {read && <p>Last read on {read}.</p>}
      <dl className="rows">
        {places.map(({ name, pages }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {pages.map(({ id, institution, title, url }) => (
                <a key={id} className="see" href={url}>{institution}: {title}</a>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Paper>
  );
}
