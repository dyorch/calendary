import type { EventType } from "@calendary/shared";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as photos from "@/shared/lib/shrink-photo";
import { createWrapper, json, mockApi } from "@/test/utils";
import { CreateEventForm } from "./CreateEventForm";

const POST = "POST /api/events";
const UPLOAD = "PUT /api/events/party/cover";
const created = { event: { slug: "party" }, manageToken: "token" };

function setup(initialType: EventType = "birthday") {
  const onCreated = vi.fn();
  render(<CreateEventForm initialType={initialType} onCreated={onCreated} />, {
    wrapper: createWrapper().wrapper,
  });
  return { onCreated, user: userEvent.setup() };
}

const submit = () => screen.getByRole("button", { name: "Publish event" });
const isChecked = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name }).checked;

async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Event name"), "  Party  ");
  await user.type(screen.getByLabelText("Hosted by"), "Ana");
  await user.type(screen.getByLabelText("Date and time"), "2027-03-20T20:00");
}

describe("CreateEventForm", () => {
  beforeEach(() => {
    // jsdom cannot decode images nor make URLs for them.
    vi.spyOn(photos, "shrinkPhoto").mockResolvedValue(new Blob(["small"]));
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
  });

  it("rejects a map link that is not a web address", async () => {
    const calls = mockApi({});
    const { user } = setup();
    await user.type(screen.getByLabelText(/Google Maps link/), "javascript:alert(1)");
    await user.click(submit());

    await screen.findByText("This value is not valid.");
    expect(calls).toHaveLength(0);
  });

  it("suggests the look of each party, and lets it be changed", async () => {
    const { user } = setup("wedding");
    expect(isChecked("Elegant")).toBe(true);

    await user.click(screen.getByRole("radio", { name: "Birthday" }));
    expect(isChecked("Playful")).toBe(true);
    expect(screen.getByRole("button", { name: "Fuchsia" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("radio", { name: "Casual" }));
    expect(screen.getByRole("button", { name: "Terracotta" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("shows the page while it is being filled in", async () => {
    const { user } = setup();
    await fillIn(user);
    const preview = within(screen.getByRole("complementary"));
    expect(preview.getByText("Party")).toBeTruthy();
    expect(preview.getByText(/March 20/)).toBeTruthy();
  });

  it("is private by default, and sends the local date as UTC without the empty fields", async () => {
    const calls = mockApi({ [POST]: () => json(created, 201) });
    const { user, onCreated } = setup("baptism");
    await fillIn(user);
    await user.click(submit());

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ ...created, coverFailed: false }));
    expect(calls).toHaveLength(1);
    expect(calls[0]?.body).toEqual({
      type: "baptism",
      style: "sweet",
      color: "#2346D1",
      visibility: "private",
      title: "Party",
      hostName: "Ana",
      startsAt: new Date("2027-03-20T20:00").toISOString(),
      website: "",
    });
  });

  it("publishes for everyone only when asked to", async () => {
    const calls = mockApi({ [POST]: () => json(created, 201) });
    const { user } = setup();
    await fillIn(user);
    await user.click(screen.getByRole("radio", { name: /^Public/ }));
    await user.click(submit());
    await waitFor(() => expect(calls[0]?.body).toMatchObject({ visibility: "public" }));
  });

  it("uploads the photo once the event exists", async () => {
    const withCover = { slug: "party", coverUrl: "/api/covers/abc" };
    const calls = mockApi({
      [POST]: () => json(created, 201),
      [UPLOAD]: () => json({ event: withCover }),
    });
    const { user, onCreated } = setup();
    await fillIn(user);
    await user.upload(screen.getByLabelText("Upload a photo"), new File(["x"], "me.jpg", { type: "image/jpeg" }));
    await screen.findByText("Change the photo");
    await user.click(submit());

    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(calls.map((call) => call.route)).toEqual([POST, UPLOAD]);
    expect(onCreated).toHaveBeenCalledWith({ event: withCover, manageToken: "token", coverFailed: false });
  });

  it("does not lose the event when the photo cannot be uploaded", async () => {
    mockApi({
      [POST]: () => json(created, 201),
      [UPLOAD]: () => json({ error: { code: "internal_error" } }, 500),
    });
    const { user, onCreated } = setup();
    await fillIn(user);
    await user.upload(screen.getByLabelText("Upload a photo"), new File(["x"], "me.jpg", { type: "image/jpeg" }));
    await screen.findByText("Change the photo");
    await user.click(submit());
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ ...created, coverFailed: true }));
  });

  it("says so when the file is not a photo", async () => {
    vi.spyOn(photos, "shrinkPhoto").mockRejectedValue(new photos.UnreadablePhotoError());
    const { user } = setup();
    await user.upload(screen.getByLabelText("Upload a photo"), new File(["x"], "me.jpg", { type: "image/jpeg" }));
    await screen.findByText(/We could not read that image/);
  });
});
