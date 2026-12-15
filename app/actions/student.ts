"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentOrNull } from "@/lib/auth";
import { FEES } from "@/lib/fees";
import { newReference, newTransactionId, type ActionResult } from "@/lib/utils";
import { applicationSchema, messageSchema, paymentOutcomeSchema, profileSchema, reexamSchema, ticketSchema } from "@/lib/validators";

const deny: ActionResult = { ok: false, message: "Your session has expired. Please sign in again." };

// ───────── Profile ─────────
export async function updateProfile(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = profileSchema.safeParse({ phone: fd.get("phone"), address: fd.get("address") ?? "" });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { error } = await createAdminClient().from("students").update(parsed.data).eq("id", me.student.id);
  if (error) return { ok: false, message: "Could not save your details." };
  revalidatePath("/student/profile");
  return { ok: true, message: "Contact details saved." };
}

// ───────── Payment helpers ─────────
async function createPayment(studentId: string, purpose: "reexam" | "photocopy" | "revaluation", refId: string, amount: number, description: string) {
  const { data, error } = await createAdminClient()
    .from("payments")
    .insert({ transaction_id: newTransactionId(), student_id: studentId, purpose, ref_id: refId, amount, description, status: "initiated" })
    .select("id")
    .single();
  if (error || !data) throw new Error("payment");
  return data.id as string;
}

const TABLE = { reexam: "reexam_registrations", photocopy: "photocopy_applications", revaluation: "revaluation_applications" } as const;

// ───────── Re-examination ─────────
export async function registerReexam(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = reexamSchema.safeParse({ subjectIds: fd.getAll("subjectId") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const db = createAdminClient();

  // Eligibility is recomputed on the server: own, published, failed results only.
  const { data: failed } = await db
    .from("results")
    .select("subject_id, subjects(code, name)")
    .eq("student_id", me.student.id)
    .eq("published", true)
    .eq("result_status", "fail")
    .in("subject_id", parsed.data.subjectIds);
  if (!failed || failed.length !== new Set(parsed.data.subjectIds).size) {
    return { ok: false, message: "One or more selected subjects are not eligible for re-examination." };
  }

  const reference = newReference("REX");
  const total = failed.length * FEES.reexamPerSubject;
  const { data: reg, error } = await db
    .from("reexam_registrations")
    .insert({ reference_no: reference, student_id: me.student.id, total_fee: total })
    .select("id")
    .single();
  if (error || !reg) return { ok: false, message: "Could not create the registration. Please try again." };

  const { error: itemErr } = await db.from("reexam_items").insert(
    failed.map((f) => ({ registration_id: reg.id, student_id: me.student.id, subject_id: f.subject_id, fee: FEES.reexamPerSubject }))
  );
  if (itemErr) {
    await db.from("reexam_registrations").delete().eq("id", reg.id);
    // unique(student_id, subject_id) rejects duplicates
    return { ok: false, message: "You already have a registration for one of these subjects." };
  }

  const paymentId = await createPayment(me.student.id, "reexam", reg.id, total, `Re-examination ${reference} (${failed.length} subject${failed.length > 1 ? "s" : ""})`);
  await db.from("reexam_registrations").update({ payment_id: paymentId }).eq("id", reg.id);
  revalidatePath("/student/reexam");
  redirect(`/student/payments/checkout/${paymentId}`);
}

export async function cancelReexam(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const id = String(fd.get("id") ?? "");
  const db = createAdminClient();
  const { data } = await db.from("reexam_registrations").select("id, status").eq("id", id).eq("student_id", me.student.id).maybeSingle();
  if (!data || data.status !== "pending_payment") return { ok: false, message: "Only unpaid registrations can be cancelled." };
  await db.from("reexam_registrations").delete().eq("id", data.id);
  revalidatePath("/student/reexam");
  return { ok: true, message: "Registration cancelled." };
}

// ───────── Photocopy / revaluation ─────────
async function applyForService(kind: "photocopy" | "revaluation", fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = applicationSchema.safeParse({ resultId: fd.get("resultId") });
  if (!parsed.success) return { ok: false, message: "Select a subject." };
  const db = createAdminClient();
  const { data: result } = await db
    .from("results")
    .select("id, subjects(code, name)")
    .eq("id", parsed.data.resultId)
    .eq("student_id", me.student.id)
    .eq("published", true)
    .maybeSingle();
  if (!result) return { ok: false, message: "That result is not available for this request." };

  const fee = kind === "photocopy" ? FEES.photocopyPerSubject : FEES.revaluationPerSubject;
  const reference = newReference(kind === "photocopy" ? "PHC" : "REV");
  const { data: app, error } = await db
    .from(TABLE[kind])
    .insert({ reference_no: reference, student_id: me.student.id, result_id: result.id, fee })
    .select("id")
    .single();
  if (error || !app) return { ok: false, message: "You have already applied for this subject." };

  const subj = result.subjects as unknown as { code: string; name: string };
  const paymentId = await createPayment(me.student.id, kind, app.id, fee, `${kind === "photocopy" ? "Photocopy" : "Revaluation"} ${reference} – ${subj.code}`);
  await db.from(TABLE[kind]).update({ payment_id: paymentId }).eq("id", app.id);
  revalidatePath(`/student/${kind}`);
  redirect(`/student/payments/checkout/${paymentId}`);
}
export async function applyPhotocopy(fd: FormData) {
  return applyForService("photocopy", fd);
}
export async function applyRevaluation(fd: FormData) {
  return applyForService("revaluation", fd);
}

// ───────── Simulated payment gateway ─────────
export async function completePayment(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = paymentOutcomeSchema.safeParse({ paymentId: fd.get("paymentId"), outcome: fd.get("outcome") });
  if (!parsed.success) return { ok: false, message: "Invalid payment request." };
  const db = createAdminClient();
  const { data: p } = await db.from("payments").select("*").eq("id", parsed.data.paymentId).eq("student_id", me.student.id).maybeSingle();
  if (!p) return { ok: false, message: "Payment not found." };
  if (p.status !== "initiated") return { ok: false, message: "This payment has already been processed." };

  const success = parsed.data.outcome === "success";
  // Conditional update: only an 'initiated' payment can transition, so a double click cannot apply twice.
  const { data: updated } = await db
    .from("payments")
    .update({ status: success ? "success" : "failed", completed_at: new Date().toISOString() })
    .eq("id", p.id)
    .eq("status", "initiated")
    .select("id");
  if (!updated?.length) return { ok: false, message: "This payment has already been processed." };

  if (success) {
    const table = TABLE[p.purpose as keyof typeof TABLE];
    if (p.purpose === "reexam") await db.from(table).update({ status: "confirmed", confirmed_at: new Date().toISOString() }).eq("id", p.ref_id);
    else await db.from(table).update({ status: "submitted" }).eq("id", p.ref_id);
  }
  revalidatePath("/student", "layout");
  redirect(`/student/payments/checkout/${p.id}`);
}

export async function retryPayment(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const db = createAdminClient();
  const { data: p } = await db.from("payments").select("*").eq("id", String(fd.get("paymentId") ?? "")).eq("student_id", me.student.id).maybeSingle();
  if (!p || p.status !== "failed") return { ok: false, message: "Only failed payments can be retried." };
  const table = TABLE[p.purpose as keyof typeof TABLE];
  const { data: target } = await db.from(table).select("id, status, payment_id").eq("id", p.ref_id).maybeSingle();
  if (!target || target.status !== "pending_payment") return { ok: false, message: "This request no longer needs payment." };
  if (target.payment_id !== p.id) return { ok: false, message: "A newer payment already exists for this request." };
  const newId = await createPayment(me.student.id, p.purpose, p.ref_id, Number(p.amount), p.description);
  await db.from(table).update({ payment_id: newId }).eq("id", p.ref_id);
  redirect(`/student/payments/checkout/${newId}`);
}

// ───────── Support tickets ─────────
export async function createTicket(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = ticketSchema.safeParse({ category: fd.get("category"), subject: fd.get("subject"), description: fd.get("description") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const db = createAdminClient();
  const { data: t, error } = await db
    .from("support_tickets")
    .insert({ ticket_no: newReference("TKT"), student_id: me.student.id, category: parsed.data.category, subject: parsed.data.subject })
    .select("id")
    .single();
  if (error || !t) return { ok: false, message: "Could not create the ticket." };
  await db.from("ticket_messages").insert({ ticket_id: t.id, sender_id: me.user.id, sender_role: "student", body: parsed.data.description });
  revalidatePath("/student/support");
  redirect(`/student/support/${t.id}`);
}

export async function replyToTicket(fd: FormData): Promise<ActionResult> {
  const me = await getStudentOrNull();
  if (!me) return deny;
  const parsed = messageSchema.safeParse({ ticketId: fd.get("ticketId"), body: fd.get("body") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const db = createAdminClient();
  const { data: t } = await db.from("support_tickets").select("id").eq("id", parsed.data.ticketId).eq("student_id", me.student.id).maybeSingle();
  if (!t) return { ok: false, message: "Ticket not found." };
  await db.from("ticket_messages").insert({ ticket_id: t.id, sender_id: me.user.id, sender_role: "student", body: parsed.data.body });
  await db.from("support_tickets").update({ status: "open", updated_at: new Date().toISOString() }).eq("id", t.id);
  revalidatePath(`/student/support/${t.id}`);
  return { ok: true, message: "Reply sent." };
}
