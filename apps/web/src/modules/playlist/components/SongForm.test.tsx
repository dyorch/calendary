import { spotifyLookupUrl } from "@calendary/shared";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createWrapper, json, mockApi } from "@/test/utils";
import { SongForm } from "./SongForm";

const ID = "1zi7xx7UVEFkmKfv06H8x0";
const LINK = `https://open.spotify.com/track/${ID}`;
const LOOKUP = `GET ${spotifyLookupUrl(ID)}`;
const POST = "POST /api/events/party/songs";

function setup() {
  render(<SongForm slug="party" />, { wrapper: createWrapper().wrapper });
  return userEvent.setup();
}
const submit = () => screen.getByRole("button", { name: "Add song" });

describe("SongForm", () => {
  it("shows which song the link is before adding it", async () => {
    const calls = mockApi({
      [LOOKUP]: () => json({ title: "One Dance", thumbnail_url: "https://img.example/1.jpg" }),
      [POST]: () => json({ song: { id: 1 } }, 201),
    });
    const user = setup();

    await user.type(screen.getByLabelText("Song link"), LINK);
    await screen.findByText("One Dance");
    await user.type(screen.getByLabelText(/Your name/), "Ana");
    await user.click(submit());

    await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Song link").value).toBe(""));
    expect(calls.at(-1)).toMatchObject({ route: POST, body: { spotifyUrl: LINK, suggestedBy: "Ana" } });
    // In case the same guest adds another one.
    expect(screen.getByLabelText<HTMLInputElement>(/Your name/).value).toBe("Ana");
  });

  it("asks for a link, and for a valid one", async () => {
    const calls = mockApi({});
    const user = setup();
    await user.click(submit());
    await screen.findByText("Fill in this field.");

    await user.type(screen.getByLabelText("Song link"), "la flaca");
    await screen.findByText("This value is not valid.");
    expect(calls).toHaveLength(0);
  });

  it("lets songs that are not on Spotify be typed", async () => {
    const calls = mockApi({ [POST]: () => json({ song: { id: 1 } }, 201) });
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Type it instead" }));
    await user.type(screen.getByLabelText("Song"), "La canción del barrio");
    await user.click(submit());

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]?.body).toMatchObject({ title: "La canción del barrio" });
    expect(calls[0]?.body).not.toHaveProperty("spotifyUrl");
  });

  it("explains when the song is already on the list", async () => {
    mockApi({
      [LOOKUP]: () => json({ title: "One Dance" }),
      [POST]: () => json({ error: { code: "song_exists" } }, 409),
    });
    const user = setup();
    await user.type(screen.getByLabelText("Song link"), LINK);
    await user.click(submit());
    await screen.findByText("That song is already on the list. Vote for it.");
  });
});
