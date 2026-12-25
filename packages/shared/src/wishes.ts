import { z } from "zod";
import { honeypot, line, paragraph } from "./fields";

export const WISH_LIMITS = { name: 60, message: 400 } as const;

export const wishSchema = z.object({
  name: line(WISH_LIMITS.name),
  message: paragraph(WISH_LIMITS.message),
  website: honeypot,
});

export type WishInput = z.input<typeof wishSchema>;
export type WishData = z.output<typeof wishSchema>;

export interface WishDto {
  id: number;
  name: string;
  message: string;
  createdAt: string;
}
