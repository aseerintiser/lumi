import type { Metadata } from "next";
import { Scene } from "@/components/scene";
import { Session } from "@/components/session/session";
import { sayReady } from "@/components/chat/talk";
import { pageState } from "@/lib/page-state";

export const metadata: Metadata = {
  title: "Step into the study",
  description: "Go through a trust study as one of its students: the real questions, one real situation, and what it showed.",
};

export default async function StepIn() {
  const page = await pageState();
  // The answer of the last step is a real one. If its official sentence has changed, the next one takes its place.
  const [question, view] = (["when", "wait", "first"] as const)
    .map((id) => [id, sayReady(id, { city: "tampere", coming: "alone" }, page)] as const)
    .find(([, view]) => view?.proofs[0]) ?? ["when", null];
  return <Session question={question} proof={view?.proofs[0] ?? null} text={view?.text ?? ""} scene={<Scene />} />;
}
