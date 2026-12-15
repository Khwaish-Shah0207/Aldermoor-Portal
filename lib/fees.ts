// Simulated fee schedule (INR). The server always recomputes fees; the client never sends amounts.
export const FEES = {
  reexamPerSubject: 1500,
  photocopyPerSubject: 500,
  revaluationPerSubject: 1000,
} as const;
