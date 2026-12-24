import type { ReadyHere } from "./type";

export const rovaniemi: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "The student housing office there is the **Domus Arctica Foundation**, DAS.",
        source: "lapland-housing",
        heading: "Apply for housing immediately",
        sentence: "Student housing in Rovaniemi is provided by the [Domus Arctica Foundation], which offers everything from shared apartments and studios to family apartments.",
      },
    ],
    note: "Domus Arctica Foundation (DAS)",
    next: ["when", "wait", "none"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "**As soon as your study place is confirmed.**",
        source: "lapland-housing",
        heading: "Apply for housing immediately",
        sentence: "Students are recommended to start looking for housing [as soon as their study place has been confirmed].",
      },
    ],
    note: "When your study place is confirmed",
    next: ["wait", "none", "form"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "I have no waiting time from an official page. **Early autumn** is the hardest time to find a home.",
        source: "lapland-housing",
        heading: "Apply for housing immediately",
        sentence: "Early autumn is the [busiest time] on the student housing market in Rovaniemi, as hundreds of students move to the city for its two higher education institutions.",
      },
    ],
    note: "Early autumn is the hardest",
    next: ["none", "when", "form"],
  },
  {
    id: "none",
    coming: "anyone",
    facts: [
      {
        text: "If nothing is free when you arrive, there is **temporary floor accommodation** for students.",
        source: "lapland-housing",
        heading: "What new students should know about Rovaniemi’s rental housing situation?",
        sentence: "In emergency situations, the Domus Arctica Foundation and the Student Union of the University of Lapland provide [temporary floor accommodation] for all higher education students.",
      },
      {
        text: "It is **the last option**, for a short time.",
        source: "lapland-housing",
        heading: "What new students should know about Rovaniemi’s rental housing situation?",
        sentence: "Floor accommodation is intended as [a last option] and is only offered temporarily to students who have not managed to find housing before the orientation week.",
      },
    ],
    next: ["when", "form", "person"],
  },
];
