import { handleAndReturnErrorResponse } from "@/lib/api/errors";
import { safeFetchNode } from "@/lib/api/safe-fetch-node";
import { ratelimitOrThrow } from "@/lib/api/utils";
import {
  getDomainQuerySchema,
  getUrlQuerySchema,
} from "@/lib/zod/schemas/links";
import { getSearchParams, isIframeableFromHeaders } from "@dub/utils";
import { NextRequest, NextResponse } from "next/server";

// Node runtime, so the outbound fetch can check each resolved IP at connect time.
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { url, domain } = getUrlQuerySchema
      .and(getDomainQuerySchema)
      .parse(getSearchParams(req.url));

    await ratelimitOrThrow(req, "iframeable");

    const res = await safeFetchNode(url);
    const iframeable = isIframeableFromHeaders({
      headers: res.headers,
      requestDomain: domain,
    });

    return NextResponse.json({ iframeable });
  } catch (error) {
    return handleAndReturnErrorResponse(error);
  }
}
