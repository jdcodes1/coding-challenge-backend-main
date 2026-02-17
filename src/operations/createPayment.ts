import { getOnePayment } from "scaffolding/getOnePayment";
import { collections } from "scaffolding/mongo";
import { PaymentDoc } from "types";
import { v4 } from "uuid";

type Params = {
  amount: number;
  recipient: string;
};

export async function createPayment(params: Params): Promise<PaymentDoc> {
  // Prevent negative amounts (how do refunds work..? probably a different endpoint)
  if (params.amount < 0) {
    throw new Error("Amount must be non-negative");
  }

  // Add a new payment document with status "pending"
  // In a real service we probably want to validate the recipient too
  const { insertedId } = await collections.payments.insertOne({
    _id: v4(),
    amount: params.amount,
    recipient: params.recipient,
    status: "pending",
  });

  return await getOnePayment(insertedId);
}
