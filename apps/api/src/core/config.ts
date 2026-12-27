// Abuse limits, enforced per client key (hashed IP) in the services
// and covered by the integration test suite.
export const RATE_LIMITS = {
  eventCreation: { max: 1, windowHours: 24 },
  wishesPerEvent: { max: 5, windowHours: 1 },
  songsPerEvent: { max: 3, windowHours: 24 },
} as const;

export const LIST_LIMITS = {
  upcomingEvents: 20,
  wishes: 100,
  songs: 100,
} as const;

/**
 * Demo events never expire: when one gets this close, it moves forward by whole
 * weeks, so it keeps its weekday and its time.
 */
export const DEMO_EVENTS = {
  /** Every creator key of the seed starts like this; a real one is a hash. */
  creatorKeyPrefix: "seed:",
  renewDaysBefore: 7,
  moveForwardDays: 12 * 7,
} as const;

/** Seconds a public response lives at the edge; see core/edge-cache. */
export const EDGE_TTL = {
  /** Only its cover, its visibility and, for demos, its date can change. */
  event: 5 * 60,
  upcomingEvents: 60,
  /** RSVP counters, messages and songs: what guests watch change. */
  activity: 15,
} as const;
