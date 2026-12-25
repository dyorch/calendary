import { createMiddleware } from "hono/factory";
import type { AppBindings } from "../core/env";
import { createServices } from "../services";

/** Exposes the services to every handler as `c.var.services`. */
export const services = createMiddleware<AppBindings>(async (c, next) => {
  c.set("services", createServices(c.env.DB));
  await next();
});
