export const PASS_MARK = 40;

export function gradeFor(marks: number) {
  if (marks >= 90) return { grade: "O", points: 10 };
  if (marks >= 80) return { grade: "A+", points: 9 };
  if (marks >= 70) return { grade: "A", points: 8 };
  if (marks >= 60) return { grade: "B+", points: 7 };
  if (marks >= 50) return { grade: "B", points: 6 };
  if (marks >= PASS_MARK) return { grade: "C", points: 5 };
  return { grade: "F", points: 0 };
}

export function evaluate(marks: number) {
  const g = gradeFor(marks);
  return { grade: g.grade, grade_points: g.points, result_status: marks >= PASS_MARK ? "pass" : "fail" } as const;
}

type Row = { grade_points: number; subjects: { credits: number } };

/** Credit-weighted grade point average. */
export function gpa(rows: Row[]) {
  const credits = rows.reduce((s, r) => s + r.subjects.credits, 0);
  if (!credits) return 0;
  return rows.reduce((s, r) => s + r.grade_points * r.subjects.credits, 0) / credits;
}
