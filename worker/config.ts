// Abuse limits, enforced per client key (hashed IP) in the service layer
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
