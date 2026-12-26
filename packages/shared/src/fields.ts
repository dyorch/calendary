import { z } from "zod";

/** Single-line text: trimmed, inner whitespace collapsed. */
export const line = (max: number) =>
  z
    .string()
    .transform((v) => v.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(1).max(max));

export const optionalLine = (max: number) =>
  z
    .string()
    .transform((v) => v.trim().replace(/\s+/g, " "))
    .pipe(z.string().max(max))
    .transform((v) => (v === "" ? undefined : v))
    .optional();

/** Multi-line text: trimmed, newlines preserved. */
export const paragraph = (max: number) =>
  z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(1).max(max));

export const optionalParagraph = (max: number) =>
  z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().max(max))
    .transform((v) => (v === "" ? undefined : v))
    .optional();

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export const optionalHttpUrl = (max: number) =>
  optionalParagraph(max).refine((v) => v === undefined || isHttpUrl(v));

/** `min(1)` tells an empty field apart from a date that cannot be read. */
export const dateString = () =>
  z.string().min(1).refine((v) => Number.isFinite(Date.parse(v)));

/** `#RRGGBB`, stored in upper case. */
export const hexColor = () =>
  z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .transform((v) => v.toUpperCase());

/** Hidden form field; real users never fill it. */
export const honeypot = z.string().optional();
