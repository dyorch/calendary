import type { WishDto, WishInput } from "../../shared/types";
import { LIST_LIMITS, RATE_LIMITS } from "../config";
import { notFound } from "../lib/errors";
import type { WishRepository } from "../repositories/wish-repository";
import { toWishDto } from "./mappers";
import { enforceWindow } from "./rate-limit";

export class WishService {
  constructor(private readonly wishes: WishRepository) {}

  async post(eventId: number, clientKey: string, input: WishInput): Promise<WishDto> {
    await enforceWindow(RATE_LIMITS.wishesPerEvent, (since) =>
      this.wishes.creationTimesSince(eventId, clientKey, since),
    );
    const row = await this.wishes.insert(eventId, clientKey, input.name, input.message);
    return toWishDto(row);
  }

  async list(eventId: number): Promise<WishDto[]> {
    const rows = await this.wishes.listByEvent(eventId, LIST_LIMITS.wishes);
    return rows.map(toWishDto);
  }

  async remove(eventId: number, wishId: number): Promise<void> {
    const deleted = await this.wishes.delete(eventId, wishId);
    if (!deleted) throw notFound("wish_not_found");
  }
}
