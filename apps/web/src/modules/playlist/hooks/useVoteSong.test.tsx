import { act, renderHook, waitFor } from "@testing-library/react";
import type { SongDto } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { createWrapper, json, mockApi } from "@/test/utils";
import { playlistKeys } from "../playlist.keys";
import { useVoteSong } from "./useVoteSong";

const song = (id: number, votes: number, votedByMe = false): SongDto => ({
  id,
  title: `Song ${id}`,
  artist: null,
  suggestedBy: null,
  votes,
  votedByMe,
  createdAt: `2027-01-0${id}T00:00:00Z`,
});

function setup(initial: SongDto[]) {
  const { queryClient, wrapper } = createWrapper();
  queryClient.setQueryData(playlistKeys.songs("party"), initial);
  const { result } = renderHook(() => useVoteSong("party"), { wrapper });
  const songs = () =>
    queryClient
      .getQueryData<SongDto[]>(playlistKeys.songs("party"))
      ?.map(({ id, votes, votedByMe }) => [id, votes, votedByMe]);
  return { vote: result, songs };
}

/** A response the test releases when it wants to. */
function deferred() {
  let release: (response: Response) => void = () => undefined;
  const response = new Promise<Response>((resolve) => {
    release = resolve;
  });
  return { response, release };
}

describe("useVoteSong", () => {
  it("counts and reorders at once, before the API answers", async () => {
    const pending = deferred();
    mockApi({ "POST /api/events/party/songs/2/votes": () => pending.response });
    const { vote, songs } = setup([song(1, 1), song(2, 1)]);

    act(() => vote.current.mutate(2));

    await waitFor(() =>
      expect(songs()).toEqual([
        [2, 2, true],
        [1, 1, false],
      ]),
    );
    expect(vote.current.isPending).toBe(true);
    await act(async () => pending.release(json({ song: song(2, 2, true) }, 201)));
  });

  it("takes the vote back when the API rejects it", async () => {
    mockApi({
      "POST /api/events/party/songs/2/votes": () => json({ error: { code: "internal_error" } }, 500),
    });
    const { vote, songs } = setup([song(1, 1), song(2, 1)]);

    act(() => vote.current.mutate(2));

    await waitFor(() => expect(vote.current.isError).toBe(true));
    expect(songs()).toEqual([
      [1, 1, false],
      [2, 1, false],
    ]);
  });

  it("a rejected vote does not undo another one in flight", async () => {
    const accepted = deferred();
    mockApi({
      "POST /api/events/party/songs/1/votes": () => accepted.response,
      "POST /api/events/party/songs/2/votes": () => json({ error: { code: "internal_error" } }, 500),
    });
    const { vote, songs } = setup([song(1, 5), song(2, 1)]);

    act(() => {
      vote.current.mutate(1);
      vote.current.mutate(2);
    });

    await waitFor(() => expect(vote.current.isError).toBe(true));
    expect(songs()).toEqual([
      [1, 6, true],
      [2, 1, false],
    ]);
    await act(async () => accepted.release(json({ song: song(1, 6, true) }, 201)));
  });
});
