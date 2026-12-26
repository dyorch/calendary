import type { Env } from "./core/env";
import { CoverStore } from "./modules/covers/cover.store";
import { EventRepository } from "./modules/events/events.repository";
import { EventService } from "./modules/events/events.service";
import { PlaylistRepository } from "./modules/playlist/playlist.repository";
import { PlaylistService } from "./modules/playlist/playlist.service";
import { SpotifyClient } from "./modules/playlist/spotify.client";
import { RsvpRepository } from "./modules/rsvps/rsvps.repository";
import { RsvpService } from "./modules/rsvps/rsvps.service";
import { WishRepository } from "./modules/wishes/wishes.repository";
import { WishService } from "./modules/wishes/wishes.service";

export interface Services {
  covers: CoverStore;
  events: EventService;
  rsvps: RsvpService;
  wishes: WishService;
  playlist: PlaylistService;
}

/** Composition root: the only place that wires services to their repositories. */
export function createServices({ DB: db, COVERS }: Pick<Env, "DB" | "COVERS">): Services {
  const covers = new CoverStore(COVERS);
  return {
    covers,
    events: new EventService(new EventRepository(db), covers),
    rsvps: new RsvpService(new RsvpRepository(db)),
    wishes: new WishService(new WishRepository(db)),
    playlist: new PlaylistService(new PlaylistRepository(db), new SpotifyClient()),
  };
}
