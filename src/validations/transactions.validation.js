import {z} from "zod"

export const transactionValidation = z.object({
    from_account:z.string(),
    to_account:z.string({error:"Please select Reciever account"}),
    amount:z.number().min(0).max(99999999),
})