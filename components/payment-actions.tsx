"use client";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { completePayment, retryPayment } from "@/app/actions/student";

export function PayButtons({ paymentId }: { paymentId: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <ActionForm action={completePayment}>
        <input type="hidden" name="paymentId" value={paymentId} />
        <input type="hidden" name="outcome" value="success" />
        <SubmitButton variant="success" className="w-full" size="lg" pendingText="Processing…">Simulate successful payment</SubmitButton>
      </ActionForm>
      <ActionForm action={completePayment}>
        <input type="hidden" name="paymentId" value={paymentId} />
        <input type="hidden" name="outcome" value="failure" />
        <SubmitButton variant="outline" className="w-full" size="lg" pendingText="Processing…">Simulate failed payment</SubmitButton>
      </ActionForm>
    </div>
  );
}

export function RetryButton({ paymentId }: { paymentId: string }) {
  return (
    <ActionForm action={retryPayment}>
      <input type="hidden" name="paymentId" value={paymentId} />
      <SubmitButton pendingText="Preparing…">Try payment again</SubmitButton>
    </ActionForm>
  );
}
