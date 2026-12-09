"use server";

import { headers } from "next/headers";
import { serverClient } from "@/sanity/lib/client";
import { applicationSubmissionSchema } from "@/lib/validation/careers";
import { checkRateLimit } from "@/lib/ai/ratelimit";

export async function submitApplication(data) {
  const parsed = applicationSubmissionSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the form fields and try again.",
    };
  }

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rateLimit = await checkRateLimit("careers", ip);
  if (!rateLimit.success) {
    return {
      success: false,
      error: "Too many submissions. Please wait a minute and try again.",
    };
  }

  if (!serverClient || !process.env.SANITY_API_TOKEN) {
    return {
      success: false,
      error:
        "Applications are temporarily unavailable. Please email career@wefik.in instead.",
    };
  }

  try {
    const {
      fullName,
      email,
      phone,
      portfolioUrl,
      resumeUrl,
      message,
      jobTitle,
    } = parsed.data;

    await serverClient.create({
      _type: "jobApplication",
      jobTitle,
      fullName,
      email,
      phone,
      portfolioUrl,
      resumeUrl,
      message,
      status: "new",
      appliedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error submitting application:", error);
    return {
      success: false,
      error: "An unexpected error occurred. Please try again later.",
    };
  }
}
