// Creates the CLIENT_KEY_SALT secret on the first release and leaves it alone
// afterwards. The value is random and goes straight to Cloudflare: it is never
// printed or stored anywhere else. Changing it would make every returning guest
// look like a new one, so it must not be regenerated.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";

const SECRET = "CLIENT_KEY_SALT";
const wranglerBin = createRequire(import.meta.url).resolve("wrangler/bin/wrangler.js");

const wrangler = (args, options = {}) =>
  execFileSync(process.execPath, [wranglerBin, ...args], {
    encoding: "utf8",
    stdio: ["pipe", "pipe", "inherit"],
    ...options,
  });

const secrets = JSON.parse(wrangler(["secret", "list", "--format", "json"]));

if (secrets.some(({ name }) => name === SECRET)) {
  console.log(`${SECRET} already exists: nothing to do.`);
} else {
  wrangler(["secret", "put", SECRET], { input: randomBytes(32).toString("base64url") });
  console.log(`${SECRET} created.`);
}
