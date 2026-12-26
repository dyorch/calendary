import type { Context } from "hono";
import type { z } from "zod";
import type { AppBindings } from "./env";
import { ApiError } from "./errors";

type FormSchema = z.ZodType<{ website?: string | undefined }>;

export function parseBody<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((i) => String(i.path[0] ?? "")))];
    throw new ApiError(400, "invalid_input", { fields });
  }
  return result.data;
}

/**
 * Validates a public form submission. Returns null when the honeypot field was
 * filled: the caller answers 204 and stores nothing, so bots see a success.
 */
export async function readForm<S extends FormSchema>(
  c: Context<AppBindings>,
  schema: S,
): Promise<z.output<S> | null> {
  const input = parseBody(schema, await readJson(c));
  const isBot = (input.website ?? "").trim() !== "";
  return isBot ? null : input;
}

export const readJson = (c: Context<AppBindings>): Promise<unknown> => c.req.json().catch(() => ({}));

export function slugParam(c: Context<AppBindings>): string {
  return c.req.param("slug") ?? "";
}

export function idParam(c: Context<AppBindings>): number {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) throw new ApiError(400, "invalid_input");
  return id;
}
