"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loginSchema, resetRequestSchema, newPasswordSchema } from "@/lib/validators";
import type { ActionResult } from "@/lib/utils";

export async function login(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({ loginId: fd.get("loginId"), password: fd.get("password"), portal: fd.get("portal") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { loginId, password, portal } = parsed.data;

  const admin = createAdminClient();
  const { data: row } = await admin.from("users").select("email, role, status").ilike("login_id", loginId).maybeSingle();
  // Same message for unknown ID and wrong password so IDs cannot be enumerated.
  const invalid = { ok: false, message: "Invalid ID or password." };
  if (!row || row.role !== portal) return invalid;
  if (row.status !== "active") return { ok: false, message: "This account is suspended. Please contact the university office." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: row.email, password });
  if (error) return invalid;
  redirect(portal === "admin" ? "/admin" : "/student");
}

async function authenticate(loginId: string, password: string, portal: "student" | "admin"): Promise<ActionResult> {
  const admin = createAdminClient();

  const { data: row } = await admin
    .from("users")
    .select("email, role, status")
    .ilike("login_id", loginId)
    .maybeSingle();

  const invalid = { ok: false, message: "Invalid ID or password." };

  if (!row || row.role !== portal) return invalid;

  if (row.status !== "active") {
    return {
      ok: false,
      message: "This account is suspended. Please contact the university office.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: row.email,
    password,
  });

  if (error) return invalid;

  redirect(portal === "admin" ? "/admin" : "/student");
}


export async function demoLogin(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const portal = fd.get("portal");

  if (portal !== "student" && portal !== "admin") {
    return { ok: false, message: "Invalid demo portal." };
  }

  const credentials = portal === "student"
    ? { loginId: "AU25CS001", password: "Student@123" }
    : { loginId: "ADMIN01", password: "Admin@12345" };

  return authenticate(credentials.loginId, credentials.password, portal);
}

export async function logout(fd: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(fd.get("portal") === "admin" ? "/admin/login" : "/login");
}

export async function requestPasswordReset(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = resetRequestSchema.safeParse({ loginId: fd.get("loginId") });
  if (!parsed.success) return { ok: false, message: "Enter a valid student ID." };
  const generic = { ok: true, message: "If that ID exists, a reset link has been sent to the registered email address." };

  const { data: row } = await createAdminClient().from("users").select("email, status").ilike("login_id", parsed.data.loginId).maybeSingle();
  if (!row || row.status !== "active") return generic;

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || h.get("origin") || `https://${h.get("host")}`;
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(row.email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
  return generic;
}

export async function setNewPassword(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = newPasswordSchema.safeParse({ password: fd.get("password"), confirm: fd.get("confirm") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, message: "Your reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: error.message };
  await supabase.auth.signOut();
  redirect("/login?reset=1");
}
