import { isHealth } from "@content/health";
import type { Message } from "./types";
import { isUrgent } from "./urgent";

/**
 * Takes messages about health or danger out of the conversation, with the reply that followed them.
 * No AI reads them, also not later as part of the history. The browser does this before it sends, and the server again.
 */
export function withoutHealth(messages: Message[]): Message[] {
  let hidden = false;
  return messages.filter(({ from, text }) => {
    if (from === "person") hidden = isHealth(text) || isUrgent(text);
    return !hidden;
  });
}
