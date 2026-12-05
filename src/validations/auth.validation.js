import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(20, "Name not more than 20 characters")
    .regex(/^[A-Za-z ]+$/, "Name can only contain letters"),

  email: z
    .string()
    .email("Invalid email address")
    .min(3, "Email must be at least 3 characters")
    .max(30, "Email not more than 20 characters"),
  
  password:z
     .string()  
     .min(8, "Password must be at least 8 characters")
     .max(20, "Password less than 20 characters"),
});
export const loginSchema = z.object({
  email: z
    .string()
    .email("Invalid email address"),
  
  password:z
     .string()
});
