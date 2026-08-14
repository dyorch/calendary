import { z } from "zod";
import { ApiError } from "./errors";

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

const isParseableDate = (value: string): boolean => Number.isFinite(Date.parse(value));

/** Single-line text: trimmed, inner whitespace collapsed. */
const line = (max: number) =>
  z
    .string()
    .transform((v) => v.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(1).max(max));

const optionalLine = (max: number) =>
  z
    .string()
    .transform((v) => v.trim().replace(/\s+/g, " "))
    .pipe(z.string().max(max))
    .transform((v) => (v === "" ? undefined : v))
    .optional();

/** Multi-line text: trimmed, newlines preserved. */
const optionalParagraph = (max: number) =>
  z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().max(max))
    .transform((v) => (v === "" ? undefined : v))
    .optional();

// Hidden form field; real users never fill it.
const honeypot = z.string().optional();

export const createEventSchema = z.object({
  title: line(80),
  hostName: line(60),
  description: optionalParagraph(600),
  startsAt: z.string().refine(isParseableDate),
  venue: optionalLine(80),
  address: optionalLine(160),
  mapsUrl: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().max(300))
    .transform((v) => (v === "" ? undefined : v))
    .optional()
    .refine((v) => v === undefined || isHttpUrl(v)),
  dressCode: optionalLine(40),
  website: honeypot,
});

export const rsvpSchema = z.object({
  name: line(60),
  attending: z.boolean(),
  guests: z.number().int().min(0).max(10).default(0),
  message: optionalParagraph(300),
  website: honeypot,
});

export const wishSchema = z.object({
  name: line(60),
  message: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(1).max(400)),
  website: honeypot,
});

export const songSchema = z.object({
  title: line(120),
  artist: optionalLine(80),
  suggestedBy: optionalLine(60),
  website: honeypot,
});

export function parseBody<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((i) => String(i.path[0] ?? "")))];
    throw new ApiError(400, "invalid_input", { fields });
  }
  return result.data;
}

export function isHoneypotTripped(data: { website?: string }): boolean {
  return typeof data.website === "string" && data.website.trim() !== "";
}
