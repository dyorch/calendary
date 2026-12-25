import { z } from "zod";
import { honeypot, line, paragraph } from "./fields";

export const wishSchema = z.object({
  name: line(60),
  message: paragraph(400),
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
