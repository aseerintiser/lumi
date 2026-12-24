import type { Metadata } from "next";
import { Paper } from "@/components/paper";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <Paper
      title="Privacy"
      lead="Lumi does not save what you type. It has no accounts, no advertising and no cookies."
    >
      <h2>When you type a question</h2>
      <p>
        Your message goes to Lumi&apos;s server and then to AI companies that find the right page and write the reply. Lumi
        uses two of them, Groq and Cloudflare. Both can work outside the EU, also in the United States.
      </p>
      <p>
        Lumi&apos;s Groq account is set to keep no messages. Cloudflare{" "}
        <a href="https://developers.cloudflare.com/workers-ai/privacy/">says</a> that it does not keep them or train AI with
        them.
      </p>
      <p>
        <b>Please leave out names, ID numbers and health details.</b> When you tap a ready question, no AI company gets
        anything. Messages with words about health or danger also go to no AI, but a word list can miss some.
      </p>

      <h2>What is saved</h2>
      <dl className="rows">
        <div>
          <dt>Daily totals</dt>
          <dd>For example, how many questions were asked today. They say nothing about you.</dd>
        </div>
        <div>
          <dt>A daily code</dt>
          <dd>
            Each person can type 20 questions a day, because the AI is free but limited. To count them, Lumi turns your
            internet address into a code that changes every day. The address is not saved, and the code is deleted the next
            night.
          </dd>
        </div>
        <div>
          <dt>Your chat, only if you want</dt>
          <dd>
            You can switch on “Keep this chat on this device” in the menu. It then stays in your browser and is never sent to
            us. Switch it off to delete it. Your colour choice also stays in your browser.
          </dd>
        </div>
      </dl>
      <p>
        Vercel runs the website and Neon runs the database, both in Frankfurt. Like every web host, Vercel sees internet
        addresses for a short time in its technical logs. That is needed to run the site and keep it safe.
      </p>

      <h2>Your rights</h2>
      <p>
        <a href="https://aseer.design">Md Aseer Intiser</a> in Tampere, Finland, is responsible for Lumi. You can ask what is
        saved about you and ask to delete it. In most cases there will be nothing to find. If you are not happy with the
        answer, you can complain to the{" "}
        <a href="https://tietosuoja.fi/en/">Finnish Data Protection Ombudsman</a>.
      </p>
      <p>
        <small>Last changed on 24 December 2026.</small>
      </p>
    </Paper>
  );
}
