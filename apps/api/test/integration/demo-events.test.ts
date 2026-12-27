import { createScheduledController, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../../src/index";
import { createEvent } from "./helpers";

const DAY_MS = 86_400_000;
const inDays = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString();
const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY_MS).toISOString();

const runDailyJob = () => worker.scheduled(createScheduledController(), env);

let n = 0;

/** Creates an event through the API and then turns it into what the test needs. */
async function eventStartingAt(startsAt: string, { isDemo }: { isDemo: boolean }): Promise<string> {
  n += 1;
  const { event } = await createEvent(`10.12.0.${n}`, { title: `Daily job ${n}` });
  await env.DB.prepare("UPDATE events SET starts_at = ?, creator_key = coalesce(?, creator_key) WHERE slug = ?")
    .bind(startsAt, isDemo ? `seed:${event.slug}` : null, event.slug)
    .run();
  return event.slug;
}

async function startOf(slug: string) {
  const row = await env.DB.prepare("SELECT starts_at FROM events WHERE slug = ?")
    .bind(slug)
    .first<{ starts_at: string }>();
  return row?.starts_at;
}

describe("daily renewal of the demo events", () => {
  beforeEach(() => env.DB.prepare("DELETE FROM events").run());

  it("moves a demo that is about to expire twelve weeks forward, same weekday and time", async () => {
    const start = inDays(6);
    const slug = await eventStartingAt(start, { isDemo: true });
    await runDailyJob();
    const moved = await startOf(slug);
    expect(moved).toBe(addDays(start, 84));
    expect(new Date(moved ?? "").getUTCDay()).toBe(new Date(start).getUTCDay());
  });

  it("brings back a demo that already passed", async () => {
    const start = inDays(-3);
    const slug = await eventStartingAt(start, { isDemo: true });
    await runDailyJob();
    expect(await startOf(slug)).toBe(addDays(start, 84));
  });

  it("leaves alone the ones that are far away, however many times it runs", async () => {
    const soon = await eventStartingAt(inDays(2), { isDemo: true });
    const start = inDays(8);
    const far = await eventStartingAt(start, { isDemo: true });
    await runDailyJob();
    const afterFirst = await startOf(soon);
    await runDailyJob();
    expect(await startOf(soon)).toBe(afterFirst);
    expect(await startOf(far)).toBe(start);
  });

  it("never touches an event somebody created", async () => {
    const start = inDays(1);
    const slug = await eventStartingAt(start, { isDemo: false });
    await runDailyJob();
    expect(await startOf(slug)).toBe(start);
  });
});
