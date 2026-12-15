import { z } from "zod";

const uuid = z.string().uuid();

export const loginSchema = z.object({
  loginId: z.string().trim().min(3, "Enter your ID").max(30).regex(/^[A-Za-z0-9_-]+$/, "ID can contain only letters, numbers, - and _"),
  password: z.string().min(1, "Enter your password").max(128),
  portal: z.enum(["student", "admin"]),
});

export const resetRequestSchema = z.object({ loginId: z.string().trim().min(3).max(30).regex(/^[A-Za-z0-9_-]+$/) });
export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters").max(128).regex(/[A-Za-z]/, "Include a letter").regex(/[0-9]/, "Include a number"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

export const profileSchema = z.object({
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number"),
  address: z.string().trim().max(250, "Address is too long"),
});

export const reexamSchema = z.object({ subjectIds: z.array(uuid).min(1, "Select at least one subject").max(10) });
export const applicationSchema = z.object({ resultId: uuid });
export const paymentOutcomeSchema = z.object({ paymentId: uuid, outcome: z.enum(["success", "failure"]) });

export const ticketSchema = z.object({
  category: z.enum(["Examination", "Fees & Payments", "Results", "Technical", "Other"]),
  subject: z.string().trim().min(5, "Subject needs at least 5 characters").max(120),
  description: z.string().trim().min(10, "Describe the issue in at least 10 characters").max(2000),
});
export const messageSchema = z.object({ ticketId: uuid, body: z.string().trim().min(1, "Write a message").max(2000) });

export const NOTICE_CATEGORIES = ["Academic", "Examination", "Fees", "Events", "General"] as const;
export const noticeSchema = z.object({
  id: uuid.optional(),
  title: z.string().trim().min(5, "Title needs at least 5 characters").max(150),
  body: z.string().trim().min(10, "Write the notice text").max(5000),
  category: z.enum(NOTICE_CATEGORIES),
  is_important: z.boolean(),
  status: z.enum(["draft", "published"]),
  publish_at: z.string().min(1, "Choose a publication date"),
  expires_at: z.string().optional(),
});

export const chatSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) })).min(1).max(20),
});

export const marksSchema = z.coerce.number().min(0, "Marks must be 0-100").max(100, "Marks must be 0-100");
export { uuid };
