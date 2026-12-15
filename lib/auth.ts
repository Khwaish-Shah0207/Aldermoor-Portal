import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type AppUser = { id: string; role: "student" | "admin"; login_id: string; full_name: string; email: string; status: string };

/** Verifies the session with Supabase Auth (not just the cookie) and loads the role from the database. */
export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await createAdminClient()
    .from("users")
    .select("id, role, login_id, full_name, email, status")
    .eq("id", data.user.id)
    .maybeSingle();
  return (row as AppUser) ?? null;
});

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.status !== "active") redirect("/admin/login?error=suspended");
  if (user.role !== "admin") redirect("/student");
  return user;
}

export const requireStudent = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.status !== "active") redirect("/login?error=suspended");
  if (user.role !== "student") redirect("/admin");
  const { data: student } = await createAdminClient()
    .from("students")
    .select("*, programmes(id, code, name, departments(name))")
    .eq("user_id", user.id)
    .single();
  if (!student) redirect("/login?error=profile");
  return { user, student: student as StudentRow };
});

export type StudentRow = {
  id: string;
  student_id: string;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  admission_year: number;
  current_semester: number;
  academic_status: string;
  programme_id: string;
  programmes: { id: string; code: string; name: string; departments: { name: string } };
};

/** Use inside server actions to return a safe error instead of throwing. */
export async function getStudentOrNull() {
  const user = await getCurrentUser();
  if (!user || user.role !== "student" || user.status !== "active") return null;
  const { data } = await createAdminClient().from("students").select("*").eq("user_id", user.id).single();
  return data ? { user, student: data as { id: string; student_id: string; programme_id: string } } : null;
}

export async function getAdminOrNull() {
  const user = await getCurrentUser();
  return user && user.role === "admin" && user.status === "active" ? user : null;
}
