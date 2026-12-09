import * as z from "zod";

const httpUrl = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .url("Invalid URL")
  .refine((value) => /^https?:\/\//i.test(value), "Use an http(s) link");

export const applicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(100, "Name is too long"),
  email: z.string().trim().email("Invalid email address").max(254),
  phone: z.string().trim().max(30, "Phone number is too long").optional(),
  portfolioUrl: httpUrl.or(z.literal("")),
  resumeUrl: httpUrl,
  message: z
    .string()
    .trim()
    .min(10, "Message is too short")
    .max(5000, "Message is too long"),
});

export const applicationSubmissionSchema = applicationSchema.extend({
  jobTitle: z.string().trim().min(1).max(200),
});
