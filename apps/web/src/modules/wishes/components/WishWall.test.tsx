import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createWrapper, json, mockApi } from "@/test/utils";
import { WishWall } from "./WishWall";

const LIST = "GET /api/events/party/wishes";
const POST = "POST /api/events/party/wishes";
const wish = (id: number, message: string) => ({ id, name: "Ana", message, createdAt: "2027-01-01" });

function renderWall() {
  return render(<WishWall slug="party" title="Wish wall" />, { wrapper: createWrapper().wrapper });
}

describe("WishWall", () => {
  it("publishes a message, shows it first and keeps the author's name", async () => {
    mockApi({
      [LIST]: () => json({ wishes: [wish(1, "First")] }),
      [POST]: () => json({ wish: wish(2, "Second") }, 201),
    });
    const user = userEvent.setup();
    renderWall();
    await screen.findByText("First");

    await user.type(screen.getByLabelText("Your name"), "Ana");
    await user.type(screen.getByLabelText("Your message"), "Second");
    await user.click(screen.getByRole("button", { name: "Leave message" }));

    await screen.findByText("Second");
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "SecondAna",
      "FirstAna",
    ]);
    expect(screen.getByLabelText<HTMLInputElement>("Your name").value).toBe("Ana");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Your message").value).toBe("");
  });

  it("sends the honeypot field, and publishes nothing when the API drops the message", async () => {
    const calls = mockApi({
      [LIST]: () => json({ wishes: [] }),
      [POST]: () => new Response(null, { status: 204 }),
    });
    const user = userEvent.setup();
    const { container } = renderWall();
    await screen.findByText(/No messages yet/);

    await user.type(screen.getByLabelText("Your name"), "Bot");
    await user.type(screen.getByLabelText("Your message"), "Spam");
    await user.type(container.querySelector(".hp-field")!, "http://spam.example");
    await user.click(screen.getByRole("button", { name: "Leave message" }));

    await waitFor(() => expect(calls.some((call) => call.route === POST)).toBe(true));
    expect(calls.find((call) => call.route === POST)?.body).toMatchObject({
      website: "http://spam.example",
    });
    expect(screen.queryByRole("listitem")).toBeNull();
  });

  it("points at the empty fields instead of calling the API", async () => {
    const calls = mockApi({ [LIST]: () => json({ wishes: [] }) });
    const user = userEvent.setup();
    renderWall();
    await screen.findByText(/No messages yet/);

    await user.click(screen.getByRole("button", { name: "Leave message" }));

    expect(await screen.findAllByText("Fill in this field.")).toHaveLength(2);
    expect(screen.getByLabelText("Your name").getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(screen.getByLabelText("Your name"));
    expect(calls.map((call) => call.route)).toEqual([LIST]);
  });

  it("offers to retry when the messages cannot be loaded", async () => {
    let attempts = 0;
    mockApi({
      [LIST]: () =>
        ++attempts === 1
          ? json({ error: { code: "internal_error" } }, 500)
          : json({ wishes: [wish(1, "Recovered")] }),
    });
    const user = userEvent.setup();
    renderWall();

    await user.click(await screen.findByRole("button", { name: "Try again" }));
    await screen.findByText("Recovered");
  });

  it("keeps long walls short until somebody asks for the rest", async () => {
    const wishes = Array.from({ length: 9 }, (_, i) => wish(i, `Message ${i}`));
    mockApi({ [LIST]: () => json({ wishes }) });
    const user = userEvent.setup();
    renderWall();

    await screen.findByText("Message 0");
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: "See all 9 messages" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(9);
  });
});
