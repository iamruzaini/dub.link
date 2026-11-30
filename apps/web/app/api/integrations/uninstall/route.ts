import { DubApiError } from "@/lib/api/errors";
import { withWorkspace } from "@/lib/auth";
import { tokenCache } from "@/lib/auth/token-cache";
import { googleAdsInstalledWorkspaces } from "@/lib/integrations/google-ads/installed-workspaces";
import { hubSpotOAuthProvider } from "@/lib/integrations/hubspot/oauth";
import { slackOAuthProvider } from "@/lib/integrations/slack/oauth";
import { prisma } from "@/lib/prisma";
import {
  GOOGLE_ADS_INTEGRATION_ID,
  HUBSPOT_INTEGRATION_ID,
  SLACK_INTEGRATION_ID,
} from "@dub/utils";
import { waitUntil } from "@vercel/functions";
import { NextResponse } from "next/server";

// DELETE /api/integrations/uninstall - uninstall an installation by id
export const DELETE = withWorkspace(
  async ({ searchParams, session, workspace }) => {
    const { installationId } = searchParams;

    const installation = await prisma.installedIntegration.findUnique({
      where: {
        id: installationId,
        projectId: workspace.id,
      },
    });

    if (!installation) {
      throw new DubApiError({
        code: "not_found",
        message: "Integration not found",
      });
    }

    if (installation.userId !== session.user.id) {
      throw new DubApiError({
        code: "unauthorized",
        message:
          "You are not authorized to uninstall this integration. Only the user who installed it can uninstall it.",
      });
    }

    // The installation's restricted tokens are deleted with it. Read their hashes
    // first, so their cached copies can be dropped too.
    const installationTokens = await prisma.restrictedToken.findMany({
      where: { installationId: installation.id },
      select: { hashedKey: true },
    });

    const { integrationId } = await prisma.installedIntegration.delete({
      where: {
        id: installationId,
      },
      select: {
        integrationId: true,
        webhooks: {
          select: {
            id: true,
            triggers: true,
          },
        },
      },
    });

    await tokenCache.deleteMany({
      hashedKeys: installationTokens.map((token) => token.hashedKey),
    });

    waitUntil(
      Promise.all([
        ...(integrationId === SLACK_INTEGRATION_ID
          ? [slackOAuthProvider.uninstall(installation)]
          : []),
        ...(integrationId === GOOGLE_ADS_INTEGRATION_ID
          ? [googleAdsInstalledWorkspaces.remove(workspace.id)]
          : []),
        ...(integrationId === HUBSPOT_INTEGRATION_ID
          ? [hubSpotOAuthProvider.uninstall(installation)]
          : []),
      ]),
    );

    return NextResponse.json({ id: installationId });
  },
  {
    requiredPermissions: ["integrations.write"],
  },
);
