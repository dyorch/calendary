import { SELF, env } from "cloudflare:test";
import type { CreateEventInput, CreateEventResult } from "@calendary/shared";

const BASE = "http://test.local";

export function get(path: string, ip: string, headers: Record<string, string> = {}) {
  return SELF.fetch(`${BASE}${path}`, {
    headers: { "CF-Connecting-IP": ip, ...headers },
  });
}

export function post(path: string, body: unknown, ip: string, headers: Record<string, string> = {}) {
  return SELF.fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip, ...headers },
    body: JSON.stringify(body),
  });
}

/** `body` goes as is, for uploads and partial updates. */
export function send(
  method: "PUT" | "PATCH",
  path: string,
  body: BodyInit,
  ip: string,
  headers: Record<string, string> = {},
) {
  return SELF.fetch(`${BASE}${path}`, {
    method,
    headers: { "CF-Connecting-IP": ip, ...headers },
    body,
  });
}

export function del(path: string, ip: string, headers: Record<string, string> = {}) {
  return SELF.fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: { "CF-Connecting-IP": ip, ...headers },
  });
}

export function futureIso(daysAhead = 30): string {
  return new Date(Date.now() + daysAhead * 86_400_000).toISOString();
}

export function eventPayload(overrides: Partial<CreateEventInput> = {}): CreateEventInput {
  return {
    title: "Rooftop Dinner",
    hostName: "Alex",
    startsAt: futureIso(),
    venue: "The Roof",
    dressCode: "Smart casual",
    visibility: "public",
    ...overrides,
  };
}

export async function createEvent(
  ip: string,
  overrides: Partial<CreateEventInput> = {},
): Promise<CreateEventResult> {
  const response = await post("/api/events", eventPayload(overrides), ip);
  if (response.status !== 201) {
    throw new Error(`event creation failed with ${response.status}`);
  }
  return response.json();
}

/** Mirrors the worker's client-key derivation so tests can query by client. */
export async function clientKeyFor(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${ip}:${env.CLIENT_KEY_SALT}`),
  );
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export async function countRows(table: "events" | "rsvps" | "wishes" | "songs" | "song_votes") {
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>();
  return row?.n ?? 0;
}
