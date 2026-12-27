import { tracks } from "../../../../habitforge.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const publicTracks = Object.fromEntries(
    Object.entries(tracks).map(([id, t]) => [
      id,
      {
        title: t.title,
        description: t.description,
        topics: t.topics.map(({ reference: _r, warmup: _w, ...topic }) => topic),
      },
    ])
  );
  return Response.json(publicTracks, {
    headers: { "Cache-Control": "no-store" },
  });
}
