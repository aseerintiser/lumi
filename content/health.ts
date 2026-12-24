/**
 * Questions about someone's health. They never go to an AI. Lumi shows how to reach the student health service.
 * Sudden danger has its own list in src/lib/reply/urgent.ts, and that one is checked first.
 */
const HEALTH =
  /\b(doctor|dentist|dental|nurse|hospital|clinic|health ?care|health (service|issue|problem)s?|medicines?|medication|prescription|psychologist|psychiatrist|therap\w+|mental health|depress\w+|anxiety|anxious|panic|pregnan\w+|vaccin\w+|fever|flu|pain|toothache|allerg\w+|disease|illness|yths|fshs)\b/i;

export const isHealth = (text: string) => HEALTH.test(text);
