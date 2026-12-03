import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook → expire the cache tag for the published document's type.
 * Webhook projection: {_type}. Secret: SANITY_REVALIDATE_SECRET.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("SANITY_REVALIDATE_SECRET not set", { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
  if (!isValidSignature) return new Response("Invalid signature", { status: 401 });
  if (!body?._type) return new Response("Missing _type", { status: 400 });

  revalidateTag(body._type, { expire: 0 });
  return Response.json({ revalidated: body._type });
}
