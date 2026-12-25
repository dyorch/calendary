import { EventRepository } from "./modules/events/events.repository";
import { EventService } from "./modules/events/events.service";
import { PlaylistRepository } from "./modules/playlist/playlist.repository";
import { PlaylistService } from "./modules/playlist/playlist.service";
import { RsvpRepository } from "./modules/rsvps/rsvps.repository";
import { RsvpService } from "./modules/rsvps/rsvps.service";
import { WishRepository } from "./modules/wishes/wishes.repository";
import { WishService } from "./modules/wishes/wishes.service";

export interface Services {
  events: EventService;
  rsvps: RsvpService;
  wishes: WishService;
  playlist: PlaylistService;
}

/** Composition root: the only place that wires services to their repositories. */
export function createServices(db: D1Database): Services {
  return {
    events: new EventService(new EventRepository(db)),
    rsvps: new RsvpService(new RsvpRepository(db)),
    wishes: new WishService(new WishRepository(db)),
    playlist: new PlaylistService(new PlaylistRepository(db)),
  };
}
