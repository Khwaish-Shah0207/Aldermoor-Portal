// Seeds the fictional Aldermoor University: programmes, terms, subjects, 40 students, results, notices, tickets, payments.
// Safe to re-run: it skips anything that already exists. Run with:  npm run seed
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const must = (r, what) => { if (r.error) { console.error(`✗ ${what}:`, r.error.message); process.exit(1); } return r.data; };

const STUDENT_PASSWORD = "Student@123";
const ADMIN_PASSWORD = "Admin@12345";

// deterministic pseudo-random so every run produces the same data
let seed = 20260101;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

function grade(m) {
  const t = [[90, "O", 10], [80, "A+", 9], [70, "A", 8], [60, "B+", 7], [50, "B", 6], [40, "C", 5]].find(([min]) => m >= min);
  return { grade: t ? t[1] : "F", grade_points: t ? t[2] : 0, result_status: m >= 40 ? "pass" : "fail" };
}

// ───────── reference data ─────────
const depts = must(await db.from("departments").upsert([
  { code: "SOC", name: "School of Computing" },
  { code: "SOM", name: "School of Management" },
], { onConflict: "code" }).select(), "departments");
const dept = Object.fromEntries(depts.map((d) => [d.code, d.id]));

const progs = must(await db.from("programmes").upsert([
  { code: "BTCS", name: "B.Tech Computer Science", department_id: dept.SOC, duration_semesters: 8 },
  { code: "BBBA", name: "BBA Business Analytics", department_id: dept.SOM, duration_semesters: 6 },
], { onConflict: "code" }).select(), "programmes");
const prog = Object.fromEntries(progs.map((p) => [p.code, p.id]));

const terms = must(await db.from("academic_terms").upsert([
  { semester_number: 1, name: "Semester 1 (Autumn 2025)", start_date: "2025-07-28", end_date: "2025-12-12" },
  { semester_number: 2, name: "Semester 2 (Spring 2026)", start_date: "2026-01-12", end_date: "2026-05-15" },
  { semester_number: 3, name: "Semester 3 (Autumn 2026)", start_date: "2026-07-27", end_date: "2026-12-11" },
], { onConflict: "semester_number" }).select(), "terms");
const term = Object.fromEntries(terms.map((t) => [t.semester_number, t.id]));

const SUBJECTS = {
  BTCS: [
    [1, "CS101", "Programming Fundamentals", 4], [1, "MA101", "Engineering Mathematics I", 4], [1, "CS102", "Digital Logic", 3], [1, "PH101", "Physics for Computing", 3], [1, "HS101", "Communication Skills", 2],
    [2, "CS201", "Data Structures", 4], [2, "MA201", "Engineering Mathematics II", 4], [2, "CS202", "Computer Organization", 3], [2, "CS203", "Object-Oriented Programming", 4], [2, "HS201", "Environmental Studies", 2],
    [3, "CS301", "Design and Analysis of Algorithms", 4], [3, "CS302", "Database Systems", 4], [3, "CS303", "Operating Systems", 4], [3, "MA301", "Discrete Mathematics", 3], [3, "HS301", "Professional Ethics", 2],
  ],
  BBBA: [
    [1, "BA101", "Principles of Management", 3], [1, "BA102", "Business Statistics", 4], [1, "BA103", "Microeconomics", 3], [1, "BA104", "Financial Accounting", 4], [1, "BA105", "Business Communication", 2],
    [2, "BA201", "Marketing Analytics", 3], [2, "BA202", "Operations Research", 4], [2, "BA203", "Macroeconomics", 3], [2, "BA204", "Data Visualization", 4], [2, "BA205", "Organizational Behaviour", 2],
    [3, "BA301", "Predictive Modelling", 4], [3, "BA302", "Corporate Finance", 4], [3, "BA303", "Database Management", 3], [3, "BA304", "Consumer Behaviour", 3], [3, "BA305", "Business Law", 2],
  ],
};
const subjectRows = Object.entries(SUBJECTS).flatMap(([p, list]) => list.map(([t, code, name, credits]) => ({ programme_id: prog[p], term_id: term[t], code, name, credits, max_marks: 100 })));
const subjects = must(await db.from("subjects").upsert(subjectRows, { onConflict: "code" }).select(), "subjects");
console.log(`✓ reference data (${subjects.length} subjects)`);

// ───────── auth users ─────────
async function ensureAuthUser(email, password, name) {
  const created = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (!created.error) return created.data.user.id;
  if (!/already|registered|exists/i.test(created.error.message)) { console.error("✗ createUser", email, created.error.message); process.exit(1); }
  for (let page = 1; page < 20; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
    const found = data?.users.find((u) => u.email === email);
    if (found) return found.id;
    if (!data?.users.length) break;
  }
  console.error("✗ could not find existing auth user", email); process.exit(1);
}

const adminId = await ensureAuthUser("admin@aldermoor.example", ADMIN_PASSWORD, "Registrar Office");
must(await db.from("users").upsert({ id: adminId, role: "admin", login_id: "ADMIN01", full_name: "Meera Kulkarni (Registrar)", email: "admin@aldermoor.example" }, { onConflict: "id" }), "admin user");

const FIRST = ["Aarav", "Vivaan", "Aditya", "Ishaan", "Kabir", "Rohan", "Arjun", "Dev", "Neil", "Yash", "Ananya", "Diya", "Isha", "Kavya", "Meera", "Navya", "Priya", "Riya", "Saanvi", "Tara"];
const LAST = ["Sharma", "Iyer", "Nair", "Menon", "Kulkarni", "Deshmukh", "Patil", "Rao", "Reddy", "Bose", "Das", "Gupta", "Joshi", "Mehta", "Shah", "Verma", "Khanna", "Pillai", "Naidu", "Banerjee"];
const specs = [];
for (const [code, tag] of [["BTCS", "CS"], ["BBBA", "BA"]]) for (let i = 1; i <= 20; i++) specs.push({ programme: code, studentId: `AU25${tag}${String(i).padStart(3, "0")}`, idx: i });

const names = new Set();
const studentIds = {}; // login id -> students.id
for (const sp of specs) {
  let name; do { name = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${pick(LAST)}`; } while (names.has(name)); names.add(name);
  if (sp.studentId === "AU25CS001") name = "Aarav Sharma"; // demo student
  const email = `${sp.studentId.toLowerCase()}@aldermoor.example`;
  const uid = await ensureAuthUser(email, STUDENT_PASSWORD, name);
  must(await db.from("users").upsert({ id: uid, role: "student", login_id: sp.studentId, full_name: name, email }, { onConflict: "id" }), "user " + sp.studentId);
  const dob = `${2005 + Math.floor(rnd() * 2)}-${String(1 + Math.floor(rnd() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`;
  const row = must(await db.from("students").upsert({
    user_id: uid, student_id: sp.studentId, programme_id: prog[sp.programme], phone: `+91 98${String(Math.floor(rnd() * 1e8)).padStart(8, "0")}`,
    address: `${10 + Math.floor(rnd() * 90)}, ${pick(["Lake View Road", "Station Road", "Hill Park Colony", "Garden Street"])}, ${pick(["Mumbai", "Pune", "Nashik", "Thane"])}`,
    date_of_birth: dob, admission_year: 2025, current_semester: 4, academic_status: "Active",
  }, { onConflict: "student_id" }).select("id").single(), "student " + sp.studentId);
  studentIds[sp.studentId] = row.id;
}
console.log(`✓ ${specs.length} students + admin`);

// ───────── results ─────────
const subjByProg = (p) => subjects.filter((s) => s.programme_id === prog[p]);
const FORCED_FAIL = { AU25CS001: ["CS102", "MA201"], AU25CS002: ["MA101"], AU25CS003: ["CS203", "HS201"], AU25BA001: ["BA102"], AU25BA002: ["BA202", "BA104"] };
const resultRows = [];
for (const sp of specs) {
  const ability = 52 + rnd() * 38; // student's baseline
  for (const s of subjByProg(sp.programme)) {
    const termNo = terms.find((t) => t.id === s.term_id).semester_number;
    let marks = Math.round(Math.min(98, Math.max(41, ability + (rnd() - 0.5) * 30)) * 2) / 2;
    if (rnd() < 0.06) marks = Math.round((22 + rnd() * 17) * 2) / 2; // random failure
    if (FORCED_FAIL[sp.studentId]?.includes(s.code)) marks = 28 + Math.floor(rnd() * 11);
    else if (FORCED_FAIL[sp.studentId] && marks < 40) marks = 55;
    // Semester 3 of BBA is left as an unpublished draft to demonstrate draft visibility.
    const published = !(sp.programme === "BBBA" && termNo === 3);
    resultRows.push({
      student_id: studentIds[sp.studentId], subject_id: s.id, term_id: s.term_id, marks, ...grade(marks),
      published, published_at: published ? new Date("2026-12-05T10:00:00+05:30").toISOString() : null,
    });
  }
}
for (let i = 0; i < resultRows.length; i += 200) must(await db.from("results").upsert(resultRows.slice(i, i + 200), { onConflict: "student_id,subject_id" }), "results");
console.log(`✓ ${resultRows.length} results (BBA semester 3 left as draft)`);

// ───────── notices ─────────
const now = Date.now(), day = 86400000;
const iso = (offset) => new Date(now + offset * day).toISOString();
const existingNotices = must(await db.from("notices").select("title"), "notices read").map((n) => n.title);
const notices = [
  ["Semester 3 results declared", "Results of Semester 3 (Autumn 2026) have been published for B.Tech Computer Science. BBA Business Analytics results will follow after moderation. Check the Results page and download your statement of marks.", "Examination", true, -5, null],
  ["Re-examination registration is open", "Students who failed one or more subjects can register for re-examination from the Re-examination page until 31 December 2026. The fee is Rs 1,500 per subject, payable through the portal. Registration is confirmed only after successful payment.", "Examination", true, -4, 20],
  ["Photocopy and revaluation window", "Applications for photocopy of answer scripts (Rs 500 per subject) and revaluation (Rs 1,000 per subject) are accepted for 10 days from the date of result publication.", "Examination", false, -4, 6],
  ["Winter break and holiday calendar", "The university will remain closed from 24 December 2026 to 2 January 2027. Classes for Semester 4 resume on 4 January 2027.", "Academic", false, -3, 30],
  ["Fee payment deadline for Semester 4", "Semester 4 tuition fee must be paid by 15 January 2027. Late payments attract a fine of Rs 100 per day. Payments made through the portal during this demonstration are simulated.", "Fees", true, -2, 40],
  ["Annual tech fest: Aldermoor Synapse 2027", "Registrations are open for hackathons, robotics and the business case challenge. Teams of up to four may register at the Student Activity Centre.", "Events", false, -1, 45],
  ["Library timings during examinations", "The central library will stay open until 11 pm on weekdays during the examination period. Student ID cards are mandatory.", "General", false, -6, 25],
  ["Updated attendance policy (draft)", "A revised attendance policy is under review by the Academic Council and will be announced shortly.", "Academic", false, 2, null, "draft"],
].filter((n) => !existingNotices.includes(n[0]));
if (notices.length) must(await db.from("notices").insert(notices.map(([title, body, category, is_important, off, exp, status]) => ({
  title, body, category, is_important, status: status ?? "published", publish_at: iso(off), expires_at: exp ? iso(exp) : null, created_by: adminId,
}))), "notices");
console.log(`✓ ${notices.length} notices`);

// ───────── re-exam registrations + payments ─────────
const { count: regCount } = await db.from("reexam_registrations").select("id", { count: "exact", head: true });
if (!regCount) {
  const subjByCode = Object.fromEntries(subjects.map((s) => [s.code, s.id]));
  const mkPay = async (sid, purpose, refId, amount, description, status, n) => must(await db.from("payments").insert({
    transaction_id: `TXN2026${String(n).padStart(4, "0")}DEMO`, student_id: sid, purpose, ref_id: refId, amount, description, status,
    created_at: iso(-3), completed_at: status === "initiated" ? null : iso(-3),
  }).select("id").single(), "payment").id;

  const plans = [
    // [studentId, reference, subject codes, payment status]
    ["AU25CS002", "REX-2026-DEMO01", ["MA101"], "success"],     // confirmed
    ["AU25CS003", "REX-2026-DEMO02", ["CS203", "HS201"], "failed"], // payment failed, can retry
    ["AU25BA001", "REX-2026-DEMO03", ["BA102"], "initiated"],   // awaiting payment
    ["AU25BA002", "REX-2026-DEMO04", ["BA202"], "success"],     // confirmed (BA104 still eligible)
  ];
  let n = 1;
  for (const [sid, ref, codes, pstatus] of plans) {
    const studentRow = studentIds[sid];
    const total = codes.length * 1500;
    const reg = must(await db.from("reexam_registrations").insert({
      reference_no: ref, student_id: studentRow, total_fee: total, status: pstatus === "success" ? "confirmed" : "pending_payment",
      created_at: iso(-3), confirmed_at: pstatus === "success" ? iso(-3) : null,
    }).select("id").single(), "reg");
    must(await db.from("reexam_items").insert(codes.map((c) => ({ registration_id: reg.id, student_id: studentRow, subject_id: subjByCode[c], fee: 1500 }))), "items");
    const pid = await mkPay(studentRow, "reexam", reg.id, total, `Re-examination ${ref} (${codes.length} subject${codes.length > 1 ? "s" : ""})`, pstatus, n++);
    await db.from("reexam_registrations").update({ payment_id: pid }).eq("id", reg.id);
  }
  // one photocopy application (paid) for the demo student
  const sid = studentIds["AU25CS001"];
  const { data: r1 } = await db.from("results").select("id").eq("student_id", sid).eq("subject_id", subjByCode["CS201"]).single();
  const ph = must(await db.from("photocopy_applications").insert({ reference_no: "PHC-2026-DEMO01", student_id: sid, result_id: r1.id, fee: 500, status: "submitted", created_at: iso(-2) }).select("id").single(), "photocopy");
  const pp = await mkPay(sid, "photocopy", ph.id, 500, "Photocopy PHC-2026-DEMO01 – CS201", "success", n++);
  await db.from("photocopy_applications").update({ payment_id: pp }).eq("id", ph.id);
  console.log("✓ re-exam registrations, payments, photocopy application");
}

// ───────── support tickets ─────────
const { count: tCount } = await db.from("support_tickets").select("id", { count: "exact", head: true });
if (!tCount) {
  const uidOf = async (sid) => (await db.from("students").select("user_id").eq("id", studentIds[sid]).single()).data.user_id;
  const tickets = [
    ["AU25CS001", "TKT-2026-DEMO01", "Results", "Marks mismatch in Digital Logic", "open", [["student", "My internal marks for CS102 look lower than the sheet shown in class. Can someone verify them?"]]],
    ["AU25CS001", "TKT-2026-DEMO02", "Fees & Payments", "Receipt not downloading", "resolved", [["student", "The receipt page shows a blank screen for my photocopy payment."], ["admin", "Thanks for reporting. Please use the Print receipt button and choose Save as PDF; we have fixed the layout issue."], ["student", "That works now, thank you."]]],
    ["AU25CS004", "TKT-2026-DEMO03", "Examination", "Hall ticket correction", "in_progress", [["student", "My name is misspelled on the hall ticket."], ["admin", "We have forwarded this to the examination cell. Please keep a copy of your ID card ready."]]],
    ["AU25BA003", "TKT-2026-DEMO04", "Technical", "Cannot update phone number", "open", [["student", "The phone number field rejects my new number."]]],
    ["AU25BA005", "TKT-2026-DEMO05", "Other", "Bonafide certificate request", "resolved", [["student", "How can I get a bonafide certificate?"], ["admin", "Visit the registrar's office with your ID card; certificates are issued within two working days."]]],
    ["AU25CS010", "TKT-2026-DEMO06", "Results", "Semester 3 result query", "in_progress", [["student", "When will revaluation results be announced?"], ["admin", "Revaluation outcomes are typically published within three weeks of the application window closing."]]],
  ];
  let k = 0;
  for (const [sid, no, category, subject, status, msgs] of tickets) {
    const t = must(await db.from("support_tickets").insert({ ticket_no: no, student_id: studentIds[sid], category, subject, status, created_at: iso(-4 + k * 0.2), updated_at: iso(-1 - k * 0.1) }).select("id").single(), "ticket");
    const studentUser = await uidOf(sid);
    must(await db.from("ticket_messages").insert(msgs.map(([role, body], i) => ({
      ticket_id: t.id, sender_id: role === "admin" ? adminId : studentUser, sender_role: role, body, created_at: iso(-4 + k * 0.2 + i * 0.1),
    }))), "messages");
    k++;
  }
  console.log(`✓ ${tickets.length} support tickets`);
}

const { count: aCount } = await db.from("activity_log").select("id", { count: "exact", head: true });
if (!aCount) {
  await db.from("activity_log").insert([
    { actor_id: adminId, action: "Results published", detail: "B.Tech Computer Science · Semester 3", created_at: iso(-5) },
    { actor_id: adminId, action: "Notice created", detail: "Re-examination registration is open", created_at: iso(-4) },
    { actor_id: adminId, action: "Ticket reply", detail: "TKT-2026-DEMO03", created_at: iso(-1) },
  ]);
}

console.log("\nSeed complete.\n  Student login: AU25CS001 / " + STUDENT_PASSWORD + "\n  Admin login:   ADMIN01 / " + ADMIN_PASSWORD);
