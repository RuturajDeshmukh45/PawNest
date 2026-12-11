const { z } = require("zod");

// Stricter than a bare .email() check: requires a real-looking domain with
// at least one dot and an alphabetic TLD (2+ letters), so "user@1234" or
// "user@asdf" (no TLD) are rejected while "user@gmail.com" is accepted.
const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .regex(STRICT_EMAIL_REGEX, "Enter a valid email address (e.g. name@example.com)");

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: emailField,
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
  role: z.enum(["owner", "vet"]).optional().default("owner"),
});

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

const forgotPasswordSchema = z.object({
  email: emailField,
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
