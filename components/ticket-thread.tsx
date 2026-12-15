import { cn, formatDateTime } from "@/lib/utils";

export type Msg = { id: string; sender_role: "student" | "admin"; body: string; created_at: string };

export function TicketThread({ messages, viewer }: { messages: Msg[]; viewer: "student" | "admin" }) {
  return (
    <ul className="space-y-4 p-5">
      {messages.map((m) => {
        const mine = m.sender_role === viewer;
        return (
          <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-[10px] px-4 py-3 text-sm",
                mine ? "bg-heading text-white" : "border border-stroke bg-surface text-heading"
              )}
            >
              <p className={cn("mb-1 text-xs", mine ? "text-cream/80" : "text-body")}>
                {m.sender_role === "admin" ? "University support" : "Student"} ·{" "}
                {formatDateTime(m.created_at)}
              </p>
              <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
