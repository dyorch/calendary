export const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type CoverType = (typeof COVER_TYPES)[number];

/** The web client shrinks photos well below this before uploading them. */
export const COVER_MAX_BYTES = 2 * 1024 * 1024;
