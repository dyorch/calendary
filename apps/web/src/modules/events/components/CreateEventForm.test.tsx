import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createWrapper, json, mockApi } from "@/test/utils";
import { CreateEventForm } from "./CreateEventForm";

const POST = "POST /api/events";

function setup() {
  const onCreated = vi.fn();
  render(<CreateEventForm onCreated={onCreated} />, { wrapper: createWrapper().wrapper });
  return { onCreated, user: userEvent.setup() };
}

const submit = () => screen.getByRole("button", { name: "Publish event" });

describe("CreateEventForm", () => {
  it("requires choosing what is being celebrated", async () => {
    const calls = mockApi({});
    const { user } = setup();

    await user.type(screen.getByLabelText("Event name"), "Party");
    await user.type(screen.getByLabelText("Hosted by"), "Ana");
    await user.type(screen.getByLabelText("Date and time"), "2027-03-20T20:00");
    await user.click(submit());

    await screen.findByText("Fill in this field.");
    expect(document.activeElement).toBe(screen.getByLabelText("What are you celebrating?"));
    expect(calls).toHaveLength(0);
  });

  it("rejects a map link that is not a web address", async () => {
    const calls = mockApi({});
    const { user } = setup();

    await user.type(screen.getByLabelText(/Google Maps link/), "javascript:alert(1)");
    await user.click(submit());

    await screen.findByText("This value is not valid.");
    expect(calls).toHaveLength(0);
  });

  it("sends the local date as UTC and leaves out the empty optional fields", async () => {
    const result = { event: { slug: "party" }, manageToken: "token" };
    const calls = mockApi({ [POST]: () => json(result, 201) });
    const { user, onCreated } = setup();

    await user.selectOptions(screen.getByLabelText("What are you celebrating?"), "Baptism");
    await user.type(screen.getByLabelText("Event name"), "  Party  ");
    await user.type(screen.getByLabelText("Hosted by"), "Ana");
    await user.type(screen.getByLabelText("Date and time"), "2027-03-20T20:00");
    await user.click(submit());

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(result));
    expect(calls[0]?.body).toEqual({
      type: "baptism",
      title: "Party",
      hostName: "Ana",
      startsAt: new Date("2027-03-20T20:00").toISOString(),
      website: "",
    });
  });
});
