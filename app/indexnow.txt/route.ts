import { validIndexNowKey } from "@/lib/indexnow";

/**
 * Serves the IndexNow key file at /indexnow.txt (referenced as `keyLocation` when submitting).
 * Returns 404 until INDEXNOW_KEY is configured. The key is public by design.
 */
export function GET() {
  const key = validIndexNowKey(process.env.INDEXNOW_KEY);
  if (!key) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
