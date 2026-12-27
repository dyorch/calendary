import { Hono } from "hono";
import type { ApiErrorBody } from "@calendary/shared";
import type { AppBindings, Env } from "./core/env";
import { ApiError } from "./core/errors";
import { clientKey } from "./middleware/client-key";
import { privateByDefault } from "./middleware/private-by-default";
import { services } from "./middleware/services";
import { coversRoutes } from "./modules/covers/covers.routes";
import { eventsRoutes } from "./modules/events/events.routes";
import { playlistRoutes } from "./modules/playlist/playlist.routes";
import { rsvpsRoutes } from "./modules/rsvps/rsvps.routes";
import { wishesRoutes } from "./modules/wishes/wishes.routes";
import { createServices } from "./services";

const app = new Hono<AppBindings>()
  .use("/api/*", privateByDefault, clientKey, services)
  .route("/api/covers", coversRoutes)
  .route("/api/events", eventsRoutes)
  .route("/api/events/:slug/rsvps", rsvpsRoutes)
  .route("/api/events/:slug/wishes", wishesRoutes)
  .route("/api/events/:slug/songs", playlistRoutes);

app.notFound((c) => {
  const body: ApiErrorBody = { error: { code: "not_found" } };
  return c.json(body, 404);
});

app.onError((err, c) => {
  if (err instanceof ApiError) {
    const body: ApiErrorBody = {
      error: {
        code: err.code,
        ...(err.retryAfterSeconds !== undefined && { retryAfterSeconds: err.retryAfterSeconds }),
        ...(err.fields !== undefined && { fields: err.fields }),
      },
    };
    const headers =
      err.retryAfterSeconds !== undefined
        ? { "Retry-After": String(err.retryAfterSeconds) }
        : undefined;
    return c.json(body, err.status as 400, headers);
  }
  console.error("unhandled error", err);
  const body: ApiErrorBody = { error: { code: "internal_error" } };
  return c.json(body, 500);
});

export default {
  fetch: app.fetch,
  /** Daily; see "triggers" in wrangler.jsonc. */
  async scheduled(_controller, env) {
    const moved = await createServices(env).events.renewDemos();
    console.log(`demo events moved forward: ${moved}`);
  },
} satisfies ExportedHandler<Env>;
