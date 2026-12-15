"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

function renderFormattedMessage(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part.replace(/\*\*/g, "")}</span>;
  });
}
const SUGGESTIONS = [
  "How do I register for re-examination?",
  "How is CGPA calculated?",
  "What happens if my payment fails?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I can help with exams, fees, results terminology and portal navigation. I can't see your personal marks or payments.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const history = next
        .filter((m) => !m.error)
        .slice(-12)
        .map(({ role, content }) => ({ role, content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        setMsgs([
          ...next,
          { role: "assistant", content: data.error ?? "Something went wrong.", error: true },
        ]);
      else setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch {
      setMsgs([
        ...next,
        {
          role: "assistant",
          content: "Network problem. Check your connection and try again.",
          error: true,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print">
      {open && (
        <div className="fixed bottom-24 right-4 z-40 flex h-[32rem] max-h-[calc(100vh-8rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-[10px] border border-stroke bg-white shadow-elevated sm:right-6">
          <div className="flex items-center justify-between bg-heading px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Aldermoor Assistant</p>
                <p className="text-xs text-cream/80">AI · may make mistakes</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1.5 transition-colors hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-[10px] px-3.5 py-2.5 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-heading text-white"
                      : m.error
                      ? "border border-red-200 bg-red-50 text-red-700"
                      : "bg-surface text-heading"
                  )}
                >
                  {renderFormattedMessage(m.content)}
                </p>
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-body">
                <Loader2 className="h-4 w-4 animate-spin text-brand" /> Thinking…
              </div>
            )}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-stroke bg-white px-3 py-1.5 text-xs font-medium text-heading transition-colors hover:border-brand hover:bg-cream"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-stroke bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Ask a question…"
              aria-label="Message"
              className="h-10 flex-1 rounded-[10px] border border-stroke px-3 text-sm text-heading placeholder:text-body/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
            <button
              disabled={busy || !input.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-brand text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close assistant" : "Open assistant"}
        className="fixed bottom-5 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-heading text-white shadow-elevated transition-all duration-300 ease-eduvera hover:scale-105 hover:bg-brand sm:right-6"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
