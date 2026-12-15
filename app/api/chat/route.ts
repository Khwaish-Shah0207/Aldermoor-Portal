import { NextResponse, type NextRequest } from "next/server";
import { getStudentOrNull } from "@/lib/auth";
import { getLiveNotices } from "@/lib/queries";
import { FAQ } from "@/lib/faq";
import { chatSchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const me = await getStudentOrNull();
  if (!me) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "The assistant is not activated yet. The administrator needs to add GROQ_API_KEY to the environment variables." },
      { status: 503 }
    );
  }

  const parsed = chatSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const notices = await getLiveNotices({ limit: 8 });
  const noticeText = notices.map((n) => `- [${n.category}${n.is_important ? ", IMPORTANT" : ""}] ${n.title}: ${n.body.slice(0, 300)}`).join("\n") || "No active notices.";

  const system = `You are the Aldermoor University student assistant inside the student portal.
Rules:
- Answer concisely (under 120 words) using ONLY the university information below. If it is not covered, say you are not sure and suggest raising a support ticket from Portal > Support.
- NEVER invent or guess a student's marks, grades, payment status, registration status or personal data. You cannot see them. For those, tell the student which portal page shows it (Results, Payments, Re-examination).
- Do not give legal, medical or financial advice. Stay on university and portal topics.

UNIVERSITY INFORMATION
${FAQ}

CURRENT NOTICES
${noticeText}`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.2,
        max_tokens: 400,
        messages: [{ role: "system", content: system }, ...parsed.data.messages],
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      const status = res.status === 401 ? 503 : res.status === 429 ? 429 : 502;
      const msg = res.status === 401 ? "The assistant key was rejected. Check GROQ_API_KEY." : res.status === 429 ? "The assistant is busy. Try again in a moment." : "The assistant is unavailable right now.";
      return NextResponse.json({ error: msg }, { status });
    }
    const json = await res.json();
    const reply: string = json.choices?.[0]?.message?.content?.trim() || "Sorry, I could not produce an answer.";
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "The assistant took too long to respond. Please try again." }, { status: 504 });
  }
}
