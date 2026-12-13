import { features } from "./env";
import { json, rateLimit, sameOrigin, clientKey } from "./security";

/**
 * Common checks for API routes: the feature is configured, the request comes from our own pages,
 * and the visitor is under the rate limit. Returns an error response, or null to continue.
 */
export async function guard(
  req: Request,
  opts: { need: "db" | "email" | "reminders"; limit?: [name: string, max: number, windowSec: number] },
): Promise<Response | null> {
  if (!features[opts.need]) return json({ error: "This feature isn't set up on this site yet." }, 503);
  if (req.method !== "GET" && !sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  if (opts.limit) {
    const [name, max, windowSec] = opts.limit;
    try {
      if (!(await rateLimit(`${name}:${clientKey(req)}`, max, windowSec)))
        return json({ error: "Too many requests. Please try again a little later." }, 429);
    } catch (e) {
      console.error("[guard] rate limit check failed:", (e as Error).message);
      return json({ error: "Something went wrong. Please try again." }, 503);
    }
  }
  return null;
}
