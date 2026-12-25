/**
 * Everything cached about one event hangs from this key, so a module can
 * refresh its own part and the whole event can be dropped at once.
 */
export const eventScope = (slug: string) => ["event", slug] as const;
