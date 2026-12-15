"use client";
import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/utils";

type Action = (fd: FormData) => Promise<ActionResult | void>;

/** Form wrapper: runs a server action, shows a toast with the result, optional reset/callback. */
export function ActionForm({
  action, children, className, resetOnSuccess, onSuccess,
}: { action: Action; children: React.ReactNode; className?: string; resetOnSuccess?: boolean; onSuccess?: () => void }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      className={className}
      action={async (fd) => {
        const r = await action(fd);
        if (!r) return;
        if (r.ok) {
          if (r.message) toast.success(r.message);
          if (resetOnSuccess) ref.current?.reset();
          onSuccess?.();
        } else toast.error(r.message ?? "Something went wrong. Please try again.");
      }}
    >
      {children}
    </form>
  );
}

export function SubmitButton({ children, pendingText, ...props }: ButtonProps & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || props.disabled} {...props}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}

/** Button that opens a confirmation dialog and only then runs the server action. */
export function ConfirmAction({
  action, hidden = {}, title, description, trigger, confirmLabel, variant = "default", triggerVariant = "outline", triggerSize = "sm",
}: {
  action: Action; hidden?: Record<string, string>; title: string; description: string; trigger: React.ReactNode; confirmLabel: string;
  variant?: ButtonProps["variant"]; triggerVariant?: ButtonProps["variant"]; triggerSize?: ButtonProps["size"];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant={triggerVariant} size={triggerSize}>{trigger}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-lg font-semibold text-heading">{title}</DialogTitle>
        <DialogDescription className="mt-2 text-sm text-body">{description}</DialogDescription>
        <ActionForm action={action} onSuccess={() => setOpen(false)} className="mt-6 flex justify-end gap-2">
          {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
          <SubmitButton variant={variant} pendingText="Working…">{confirmLabel}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
