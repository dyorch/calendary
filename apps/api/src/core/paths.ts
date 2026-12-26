/** API paths, for the code that has to purge what another route stored. */
export const apiPaths = {
  events: () => "/api/events",
  event: (slug: string) => `/api/events/${slug}`,
  cover: (id: string) => `/api/covers/${id}`,
  rsvpSummary: (slug: string) => `/api/events/${slug}/rsvps/summary`,
  wishes: (slug: string) => `/api/events/${slug}/wishes`,
  songs: (slug: string) => `/api/events/${slug}/songs`,
};
