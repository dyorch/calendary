import type { WishData, WishDto } from "@calendary/shared";
import { LIST_LIMITS, RATE_LIMITS } from "../../core/config";
import { notFound } from "../../core/errors";
import { enforceWindow } from "../../core/rate-limit";
import { toWishDto } from "./wishes.mapper";
import type { WishRepository } from "./wishes.repository";

export class WishService {
  constructor(private readonly wishes: WishRepository) {}

  async post(eventId: number, clientKey: string, input: WishData): Promise<WishDto> {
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
