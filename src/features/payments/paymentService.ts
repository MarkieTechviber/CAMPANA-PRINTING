import { api } from "../../api/client";
export const paymentService = {
  submitProof: api.submitPaymentProof,
  verify: api.verifyPayment,
  markPaid: api.markPaymentPaid
};
