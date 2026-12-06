/**
 * Payments API contract (NOT implemented — no money moves in the demo).
 * POST /payments/mpesa/stk-push body: { phone: string, amount: number, reference: string } -> { checkoutRequestId: string }
 * GET  /payments/:checkoutRequestId/status -> { status: "PENDING" | "SUCCESS" | "FAILED" }
 */
import { USE_MOCKS, http, mockDelay } from "./client";
export const paymentsApi = {
  mpesaStkPush: (
    phone: string,
    amount: number,
    reference: string,
  ): Promise<{ checkoutRequestId: string; demo: true }> =>
    USE_MOCKS
      ? mockDelay({ checkoutRequestId: `DEMO-${reference}`, demo: true as const }, 600)
      : http("/payments/mpesa/stk-push", {
          method: "POST",
          body: JSON.stringify({ phone, amount, reference }),
        }),
};
