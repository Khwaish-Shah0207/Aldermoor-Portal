import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getStudentOrNull } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPublishedResults, groupByTerm } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const me = await getStudentOrNull();
  if (!me) return new NextResponse("Unauthorized", { status: 401 });
  // Students download only their own record; no student id is accepted from the URL.

  const term = req.nextUrl.searchParams.get("term") ?? "all";
  const db = createAdminClient();
  const { data: s } = await db
    .from("students")
    .select("student_id, admission_year, current_semester, date_of_birth, programmes(name, departments(name)), users(full_name)")
    .eq("id", me.student.id)
    .single();
  if (!s) return new NextResponse("Not found", { status: 404 });
  const prog = s.programmes as unknown as { name: string; departments: { name: string } };
  const name = (s.users as unknown as { full_name: string }).full_name;

  const all = await getPublishedResults(me.student.id);
  const overall = groupByTerm(all);
  const terms = term === "all" ? overall.terms : overall.terms.filter((t) => t.termId === term);
  if (!terms.length) return new NextResponse("No published results for this selection", { status: 404 });

  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.075, 0.1, 0.25);
  const grey = rgb(0.4, 0.43, 0.5);
  const W = 595, H = 842, M = 40;

  let page = pdf.addPage([W, H]);
  let y = H - M;
  const text = (t: string, x: number, size = 10, f = font, color = rgb(0.1, 0.1, 0.15)) => page.drawText(t, { x, y, size, font: f, color });
  const newPage = () => { page = pdf.addPage([W, H]); y = H - M; };

  page.drawRectangle({ x: 0, y: H - 70, width: W, height: 70, color: navy });
  y = H - 34; text("Aldermoor University", M, 18, bold, rgb(1, 1, 1));
  y -= 18; text("Statement of Examination Results", M, 10, font, rgb(0.8, 0.85, 1));
  y = H - 100;

  const info: [string, string][] = [["Student", name], ["Student ID", s.student_id], ["Programme", prog.name], ["Department", prog.departments.name], ["Admission year", String(s.admission_year)], ["Current semester", String(s.current_semester)]];
  info.forEach(([k, v], i) => {
    const x = i % 2 === 0 ? M : W / 2 + 10;
    if (i % 2 === 0 && i) y -= 16;
    text(`${k}:`, x, 9, font, grey); text(v, x + 85, 10, bold);
  });
  y -= 30;

  const cols = [M, M + 62, M + 290, M + 340, M + 395, M + 435, M + 480];
  for (const t of terms) {
    if (y < 200) newPage();
    text(t.term.name, M, 12, bold, navy);
    text(`SGPA ${t.sgpa.toFixed(2)}`, W - M - 70, 11, bold, navy);
    y -= 8;
    page.drawRectangle({ x: M, y: y - 6, width: W - 2 * M, height: 18, color: rgb(0.93, 0.94, 0.98) });
    y -= 1;
    ["Code", "Subject", "Credits", "Marks", "Grade", "Points", "Result"].forEach((h, i) => text(h, cols[i] + 4, 8.5, bold, navy));
    y -= 18;
    for (const r of t.rows) {
      if (y < 80) newPage();
      const fail = r.result_status === "fail";
      const color = fail ? rgb(0.7, 0.1, 0.1) : rgb(0.1, 0.1, 0.15);
      [r.subjects.code, r.subjects.name.slice(0, 40), String(r.subjects.credits), `${r.marks}/${r.subjects.max_marks}`, r.grade, String(r.grade_points), fail ? "FAIL" : "PASS"].forEach((v, i) =>
        text(v, cols[i] + 4, 9, i === 6 ? bold : font, color)
      );
      y -= 15;
    }
    y -= 18;
  }

  if (y < 110) newPage();
  const failed = terms.flatMap((t) => t.rows).filter((r) => r.result_status === "fail").length;
  page.drawLine({ start: { x: M, y: y + 6 }, end: { x: W - M, y: y + 6 }, thickness: 0.6, color: grey });
  y -= 10;
  text(term === "all" ? `CGPA (all published semesters): ${overall.cgpa.toFixed(2)}` : `SGPA: ${terms[0].sgpa.toFixed(2)}   ·   CGPA to date: ${overall.cgpa.toFixed(2)}`, M, 11, bold, navy);
  y -= 16;
  text(`Overall result: ${failed ? `${failed} subject(s) to clear` : "All subjects passed"}`, M, 10, bold, failed ? rgb(0.7, 0.1, 0.1) : rgb(0.05, 0.5, 0.25));
  y -= 28;
  text(`Generated on ${new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} from the Aldermoor student portal. Computer-generated; fictional university for demonstration.`, M, 7.5, font, grey);

  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="results-${s.student_id}-${term === "all" ? "transcript" : "semester"}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
