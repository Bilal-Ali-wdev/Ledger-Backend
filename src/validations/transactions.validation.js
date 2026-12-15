import { z } from "zod";

export const transactionValidation = z.object({
  to_account: z.string({ error: "Please select Reciever account" }),
  amount: z.number().min(0).max(99999999),
  idempotent_key: z.string({ error: "Idempotent key is required" }),
});
