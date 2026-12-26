// The player Spotify offers to other pages. It works without an account or a
// key: people who are not signed in hear a 30-second sample of each song.
// https://developer.spotify.com/documentation/embeds/references/iframe-api

const SCRIPT_URL = "https://open.spotify.com/embed/iframe-api/v1";

export interface PlaybackUpdate {
  data: { isPaused: boolean; duration: number; position: number };
}

export interface EmbedController {
  loadUri(uri: string): void;
  play(): void;
  destroy(): void;
  addListener(event: "ready", listener: () => void): void;
  addListener(event: "playback_update", listener: (update: PlaybackUpdate) => void): void;
}

export interface EmbedApi {
  createController(
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    onCreated: (controller: EmbedController) => void,
  ): void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: EmbedApi) => void;
  }
}

let loading: Promise<EmbedApi> | undefined;

/** Loads the script the first time somebody presses play, and only then. */
export function loadEmbedApi(): Promise<EmbedApi> {
  loading ??= new Promise<EmbedApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onerror = () => {
      // Let the next attempt start over.
      loading = undefined;
      script.remove();
      reject(new Error("spotify embed could not be loaded"));
    };
    document.head.append(script);
  });
  return loading;
}

export const trackUri = (id: string) => `spotify:track:${id}`;
