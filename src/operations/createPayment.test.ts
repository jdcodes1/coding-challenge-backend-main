import { expect, it } from "@jest/globals";
import { createPayment } from "./createPayment";
import { getOnePayment } from "scaffolding/getOnePayment";

it("persists payment", async () => {
  const payment = await createPayment({
    amount: 100,
    recipient: "test@example.com",
  });

  expect(payment._id).toBeDefined();
  expect(payment.amount).toBe(100);
  expect(payment.recipient).toBe("test@example.com");
  expect(payment.status).toBe("pending");

  const persistedPayment = await getOnePayment(payment._id);
  expect(persistedPayment).toBeDefined();
  expect(persistedPayment?.amount).toBe(100);
});

it("errors if negative amount", async () => {
  await expect(
    createPayment({ amount: -100, recipient: "test@example.com" })
  ).rejects.toThrow("Amount must be non-negative");
});
