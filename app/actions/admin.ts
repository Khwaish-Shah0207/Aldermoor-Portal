"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminOrNull } from "@/lib/auth";
import { logActivity } from "@/lib/queries";
import { evaluate } from "@/lib/grades";
import { messageSchema, marksSchema, noticeSchema, uuid } from "@/lib/validators";
import type { ActionResult } from "@/lib/utils";

const deny: ActionResult = { ok: false, message: "Admin access required. Please sign in again." };

// ───────── Students ─────────
export async function setStudentStatus(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const userId = uuid.safeParse(fd.get("userId"));
  const status = fd.get("status") === "suspended" ? "suspended" : "active";
  if (!userId.success) return { ok: false, message: "Invalid student." };
  const db = createAdminClient();
  const { data: u } = await db.from("users").select("id, role, login_id").eq("id", userId.data).maybeSingle();
  if (!u || u.role !== "student") return { ok: false, message: "Student not found." };
  await db.from("users").update({ status }).eq("id", u.id);
  await logActivity(admin.id, status === "suspended" ? "Account suspended" : "Account reactivated", u.login_id);
  revalidatePath("/admin/students", "layout");
  return { ok: true, message: status === "suspended" ? "Account suspended." : "Account reactivated." };
}

// ───────── Results ─────────
export async function saveResults(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const intent = fd.get("intent") === "publish" ? "publish" : "draft";
  const programmeId = uuid.safeParse(fd.get("programmeId"));
  const termId = uuid.safeParse(fd.get("termId"));
  if (!programmeId.success || !termId.success) return { ok: false, message: "Choose a programme and a term." };
  const db = createAdminClient();

  const [{ data: subjects }, { data: students }] = await Promise.all([
    db.from("subjects").select("id").eq("programme_id", programmeId.data).eq("term_id", termId.data),
    db.from("students").select("id").eq("programme_id", programmeId.data),
  ]);
  const subjectIds = new Set((subjects ?? []).map((s) => s.id));
  const studentIds = new Set((students ?? []).map((s) => s.id));

  const rows: Record<string, unknown>[] = [];
  for (const [key, raw] of fd.entries()) {
    if (!key.startsWith("m_") || typeof raw !== "string" || raw.trim() === "") continue;
    const [, studentId, subjectId] = key.split("_");
    if (!studentIds.has(studentId) || !subjectIds.has(subjectId)) continue; // ignore tampered keys
    const marks = marksSchema.safeParse(raw);
    if (!marks.success) return { ok: false, message: `Invalid marks "${raw}". Use a number from 0 to 100.` };
    rows.push({ student_id: studentId, subject_id: subjectId, term_id: termId.data, marks: marks.data, ...evaluate(marks.data), updated_at: new Date().toISOString() });
  }
  if (!rows.length && intent === "draft") return { ok: false, message: "Enter at least one mark to save." };

  // 'published' is deliberately absent from the upsert: new rows default to draft, existing rows keep their state.
  if (rows.length) {
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await db.from("results").upsert(rows.slice(i, i + 200), { onConflict: "student_id,subject_id" });
      if (error) return { ok: false, message: "Could not save marks. Please try again." };
    }
  }
  if (intent === "publish") {
    const { data } = await db
      .from("results")
      .update({ published: true, published_at: new Date().toISOString() })
      .eq("term_id", termId.data)
      .in("student_id", [...studentIds])
      .eq("published", false)
      .select("id");
    await logActivity(admin.id, "Results published", `${data?.length ?? 0} result rows`);
    revalidatePath("/admin/results");
    return { ok: true, message: `Published ${data?.length ?? 0} result entries. Students can now see them.` };
  }
  await logActivity(admin.id, "Result draft saved", `${rows.length} marks`);
  revalidatePath("/admin/results");
  return { ok: true, message: `Saved ${rows.length} marks as draft. Drafts are invisible to students.` };
}

export async function unpublishTerm(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const programmeId = uuid.safeParse(fd.get("programmeId"));
  const termId = uuid.safeParse(fd.get("termId"));
  if (!programmeId.success || !termId.success) return { ok: false, message: "Invalid selection." };
  const db = createAdminClient();
  const { data: st } = await db.from("students").select("id").eq("programme_id", programmeId.data);
  const { data } = await db.from("results").update({ published: false, published_at: null }).eq("term_id", termId.data).in("student_id", (st ?? []).map((s) => s.id)).select("id");
  await logActivity(admin.id, "Results unpublished", `${data?.length ?? 0} result rows`);
  revalidatePath("/admin/results");
  return { ok: true, message: "Results moved back to draft." };
}

// ───────── Notices ─────────
export async function saveNotice(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const parsed = noticeSchema.safeParse({
    id: fd.get("id") || undefined,
    title: fd.get("title"),
    body: fd.get("body"),
    category: fd.get("category"),
    is_important: fd.get("is_important") === "on",
    status: fd.get("intent") === "publish" ? "published" : "draft",
    publish_at: fd.get("publish_at"),
    expires_at: fd.get("expires_at") || undefined,
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { id, ...v } = parsed.data;
  const publishAt = new Date(v.publish_at + "+05:30");
  const expiresAt = v.expires_at ? new Date(v.expires_at + "+05:30") : null;
  if (Number.isNaN(publishAt.getTime()) || (expiresAt && Number.isNaN(expiresAt.getTime()))) return { ok: false, message: "Invalid date." };
  if (expiresAt && expiresAt <= publishAt) return { ok: false, message: "Expiry must be after the publication date." };
  const payload = { ...v, publish_at: publishAt.toISOString(), expires_at: expiresAt?.toISOString() ?? null };

  const db = createAdminClient();
  const { error } = id ? await db.from("notices").update(payload).eq("id", id) : await db.from("notices").insert({ ...payload, created_by: admin.id });
  if (error) return { ok: false, message: "Could not save the notice." };
  await logActivity(admin.id, id ? "Notice updated" : "Notice created", v.title);
  revalidatePath("/admin/notices");
  redirect("/admin/notices?saved=1");
}

export async function deleteNotice(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const id = uuid.safeParse(fd.get("id"));
  if (!id.success) return { ok: false, message: "Invalid notice." };
  const { data } = await createAdminClient().from("notices").delete().eq("id", id.data).select("title").maybeSingle();
  await logActivity(admin.id, "Notice deleted", data?.title);
  revalidatePath("/admin/notices");
  return { ok: true, message: "Notice deleted." };
}

// ───────── Tickets ─────────
export async function adminReply(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const parsed = messageSchema.safeParse({ ticketId: fd.get("ticketId"), body: fd.get("body") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const db = createAdminClient();
  const { data: t } = await db.from("support_tickets").select("id, status, ticket_no").eq("id", parsed.data.ticketId).maybeSingle();
  if (!t) return { ok: false, message: "Ticket not found." };
  await db.from("ticket_messages").insert({ ticket_id: t.id, sender_id: admin.id, sender_role: "admin", body: parsed.data.body });
  await db.from("support_tickets").update({ status: t.status === "open" ? "in_progress" : t.status, updated_at: new Date().toISOString() }).eq("id", t.id);
  await logActivity(admin.id, "Ticket reply", t.ticket_no);
  revalidatePath(`/admin/tickets/${t.id}`);
  return { ok: true, message: "Reply sent." };
}

export async function setTicketStatus(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const id = uuid.safeParse(fd.get("ticketId"));
  const status = String(fd.get("status"));
  if (!id.success || !["open", "in_progress", "resolved"].includes(status)) return { ok: false, message: "Invalid request." };
  const { data } = await createAdminClient().from("support_tickets").update({ status, updated_at: new Date().toISOString() }).eq("id", id.data).select("ticket_no").maybeSingle();
  await logActivity(admin.id, `Ticket ${status.replace("_", " ")}`, data?.ticket_no);
  revalidatePath("/admin/tickets", "layout");
  return { ok: true, message: status === "resolved" ? "Ticket resolved." : "Status updated." };
}

// ───────── Photocopy / revaluation ─────────
export async function setApplicationStatus(fd: FormData): Promise<ActionResult> {
  const admin = await getAdminOrNull();
  if (!admin) return deny;
  const id = uuid.safeParse(fd.get("id"));
  const kind = fd.get("kind") === "revaluation" ? "revaluation_applications" : "photocopy_applications";
  const status = String(fd.get("status"));
  if (!id.success || !["in_progress", "completed", "rejected"].includes(status)) return { ok: false, message: "Invalid request." };
  const db = createAdminClient();
  // Only paid applications can be progressed.
  const { data } = await db.from(kind).update({ status }).eq("id", id.data).neq("status", "pending_payment").select("reference_no").maybeSingle();
  if (!data) return { ok: false, message: "Unpaid applications cannot be processed." };
  await logActivity(admin.id, `Application ${status.replace("_", " ")}`, data.reference_no);
  revalidatePath("/admin/applications");
  return { ok: true, message: "Status updated." };
}
