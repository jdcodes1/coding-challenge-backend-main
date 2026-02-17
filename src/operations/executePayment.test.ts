import { expect, it } from "@jest/globals";
import { createPayment } from "./createPayment";
import { executePayment } from "./executePayment";

it("executes payment through vendor interface", async () => {
  const payment = await createPayment({
    amount: 100,
    recipient: "test@example.com",
  });

  const executed = await executePayment(payment._id);

  expect(executed.status).toBe("succeeded");
  expect(executed._id).toBe(payment._id);
});

it("allows failed payments to be re-executed", async () => {
  const payment = await createPayment({
    amount: 650, // 600 < x < 700 always fails in mock service
    recipient: "test@example.com",
  });

  const firstAttempt = await executePayment(payment._id);
  expect(firstAttempt.status).toBe("failed");

  const secondAttempt = await executePayment(payment._id);
  expect(secondAttempt.status).toBe("failed");
});

it("prevents successful payments from being executed again", async () => {
  const payment = await createPayment({
    amount: 100,
    recipient: "test@example.com",
  });

  const executed = await executePayment(payment._id);
  expect(executed.status).toBe("succeeded");

  await expect(executePayment(payment._id)).rejects.toThrow(
    "Payment cannot be executed"
  );
});

it("prevents concurrent executions of payment", async () => {
  const payment = await createPayment({
    amount: 100,
    recipient: "test@example.com",
  });

  const results = await Promise.allSettled([
    executePayment(payment._id),
    executePayment(payment._id),
  ]);

  const succeeded = results.filter((r) => r.status === "fulfilled");
  const failed = results.filter((r) => r.status === "rejected");

  expect(succeeded).toHaveLength(1);
  expect(failed).toHaveLength(1);
});
