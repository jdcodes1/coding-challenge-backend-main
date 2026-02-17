import { PaymentDoc } from "types";
import { collections } from "scaffolding/mongo";
import { sendVendorPayment } from "scaffolding/vendor/sendVendorPayment";
import { getOnePayment } from "scaffolding/getOnePayment";

export async function executePayment(id: string): Promise<PaymentDoc> {
  // Atomically set status to processing only if pending or failed
  // This prevents concurrent executions and allows retries for failed payments
  const result = await collections.payments.findOneAndUpdate(
    { _id: id, status: { $in: ["pending", "failed"] } },
    { $set: { status: "processing" } }
  );

  // Blocks double execution if processing or succeeded
  if (!result) {
    throw new Error("Payment cannot be executed");
  }

  // Calls vendor service to process payment. Recipient is technically unused
  const vendorResponse = await sendVendorPayment(
    result.recipient,
    result.amount
  );

  // Update payment status based on vendor response, ideally this would be more robust or share the status codes
  const finalStatus = vendorResponse.type === "SUCCEEDED" ? "succeeded" : "failed";

  // Update payment status to be final status
  await collections.payments.updateOne(
    { _id: id },
    { $set: { status: finalStatus } }
  );

  return await getOnePayment(id);
}
