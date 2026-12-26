import type { EventDto } from "@calendary/shared";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { eventScope } from "@/shared/lib/query-keys";
import { createWrapper, json, mockApi } from "@/test/utils";
import { EventSettings } from "./EventSettings";

const event = { slug: "party", visibility: "private", coverUrl: "/api/covers/abc" } as EventDto;

function setup() {
  const { wrapper, queryClient } = createWrapper();
  render(<EventSettings event={event} token="secret" />, { wrapper });
  return { user: userEvent.setup(), queryClient };
}

describe("EventSettings", () => {
  it("publishes a private event", async () => {
    const calls = mockApi({
      "PATCH /api/events/party": () => json({ event: { ...event, visibility: "public" } }),
    });
    const { user, queryClient } = setup();
    await user.click(screen.getByRole("radio", { name: /^Public/ }));

    await waitFor(() =>
      expect(queryClient.getQueryData(eventScope("party"))).toMatchObject({ visibility: "public" }),
    );
    expect(calls[0]?.body).toEqual({ visibility: "public" });
  });

  it("goes back to the drawing", async () => {
    mockApi({ "DELETE /api/events/party/cover": () => json({ event: { ...event, coverUrl: null } }) });
    const { user, queryClient } = setup();
    await user.click(screen.getByRole("button", { name: "Use the party drawing" }));
    await waitFor(() =>
      expect(queryClient.getQueryData(eventScope("party"))).toMatchObject({ coverUrl: null }),
    );
  });
});
