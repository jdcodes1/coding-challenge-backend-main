export type PaymentDoc = {
  _id: string;
  amount: number;
  recipient: string;
  status: "pending" | "processing" | "succeeded" | "failed";
};
