/** Record sleeve, or a note when the song did not come from Spotify. */
export function SongArt({ imageUrl }: { imageUrl: string | null }) {
  if (imageUrl) {
    return <img className="song-art" src={imageUrl} alt="" width="48" height="48" loading="lazy" />;
  }
  return (
    <span className="song-art song-art--empty" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24">
        <path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="6.5" cy="17" rx="3" ry="2.4" fill="currentColor" />
        <ellipse cx="16.5" cy="15" rx="3" ry="2.4" fill="currentColor" />
      </svg>
    </span>
  );
}
