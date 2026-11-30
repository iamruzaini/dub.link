import { withSession } from "@/lib/auth";
import { tokenCache } from "@/lib/auth/token-cache";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET /api/user/tokens – get all tokens for a specific user
export const GET = withSession(async ({ session }) => {
  const tokens = await prisma.token.findMany({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
      name: true,
      partialKey: true,
      createdAt: true,
      lastUsed: true,
    },
    orderBy: [
      {
        lastUsed: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
  });
  return NextResponse.json(tokens);
});

// DELETE /api/user/tokens – delete a token for a specific user
export const DELETE = withSession(async ({ searchParams, session }) => {
  const { id } = searchParams;
  const response = await prisma.token.delete({
    where: {
      id,
      userId: session.user.id,
    },
  });

  // Drop the cached copy now, so the revoked key stops working immediately.
  await tokenCache.delete({ hashedKey: response.hashedKey });

  return NextResponse.json(response);
});
