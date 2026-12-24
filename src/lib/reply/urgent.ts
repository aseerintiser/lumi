/**
 * Words about danger or sudden illness. These messages never go to an AI.
 * A list like this always misses some, so the screen also shows the numbers in the menu.
 */
const URGENT = [
  /\b(suicid\w*|kill (myself|me)|end my life|want to die|hurt myself|self[- ]?harm\w*)\b/i,
  /\b(can(no|')?t|cannot|hard to) breathe?\b|\b(chest pain|heart attack|stroke|unconscious|overdose\w*|bleeding|seizure)\b/i,
  /\b(call|need) (an )?(ambulance|112)\b|\bemergency (room|number|clinic)\b|\bmedical emergency\b/i,
  /\b(i am|i'm|im|feel(ing)?|my \w+ is) (very |really |so )?(sick|ill|injured)\b(?! (of|and tired))/i,
  /\b(being|am|was|been) (attacked|threatened|beaten|raped)\b|\bfire in\b/i,
];

export const isUrgent = (text: string) => URGENT.some((words) => words.test(text.replace(/’/g, "'")));
