export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Liveness only: no secrets, visitor data, database writes, or external messages.
export function GET() {
  return Response.json(
    { status: "ok", release: process.env.RELEASE_ID || "local" },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
