import * as z from "zod";

const httpUrl = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .url("Invalid URL")
  .refine((value) => /^https?:\/\//i.test(value), "Use an http(s) link");

/** The code in a colleague's personal link (hr.wefik.in, Refer a friend). */
export const REF_CODE = /^[A-HJKMNP-Z2-9]{6}$/;

// The fields typed in the application form. The resume is a file upload;
// a link (Google Drive, Dropbox) is accepted instead when no file is sent.
export const applicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(100, "Name is too long"),
  email: z.string().trim().email("Invalid email address").max(254),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  portfolioUrl: httpUrl.or(z.literal("")).optional(),
  resumeUrl: httpUrl.or(z.literal("")).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Message is too short")
    .max(5000, "Message is too long"),
  // Spam trap, kept so the form passes it on; the server rejects it if filled.
  company: z.string().max(200).optional(),
});

export const applicationSubmissionSchema = applicationSchema.extend({
  jobSlug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/),
});
