import { Hono } from "hono";
import type { AppBindings } from "./env";
import { ApiError } from "./lib/errors";
import { clientKey } from "./middleware/client-key";
import { eventsRoute } from "./routes/events";
import { rsvpsRoute } from "./routes/rsvps";
import { songsRoute } from "./routes/songs";
import { wishesRoute } from "./routes/wishes";
import type { ApiErrorBody } from "../shared/types";

const app = new Hono<AppBindings>()
  .use("/api/*", clientKey)
  .route("/api/events", eventsRoute)
  .route("/api/events/:slug/rsvps", rsvpsRoute)
  .route("/api/events/:slug/wishes", wishesRoute)
  .route("/api/events/:slug/songs", songsRoute);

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

export default app;
