import { DubApiError } from "@/lib/api/errors";
import { withWorkspace } from "@/lib/auth";
import { verifyFolderAccess } from "@/lib/folder/permissions";
import { prisma } from "@/lib/prisma";
import {
  dashboardSchema,
  updateDashboardBodySchema,
} from "@/lib/zod/schemas/dashboard";
import { waitUntil } from "@vercel/functions";
import { NextResponse } from "next/server";

const getDashboardOrThrow = async ({
  id,
  workspaceId,
}: {
  id: string;
  workspaceId: string;
}) => {
  const dashboard = await prisma.dashboard.findUnique({
    where: { id, projectId: workspaceId },
  });

  if (!dashboard) {
    throw new DubApiError({
      code: "not_found",
      message: "Dashboard not found",
    });
  }

  return dashboard;
};

// A dashboard sits in a folder directly, or through its link. Changing it needs the
// same folder write permission that creating it needs (see POST /api/dashboards).
const assertDashboardFolderAccess = async ({
  dashboard,
  workspace,
  userId,
}: {
  dashboard: { folderId: string | null; linkId: string | null };
  workspace: Parameters<typeof verifyFolderAccess>[0]["workspace"];
  userId: string;
}) => {
  let folderId = dashboard.folderId;

  if (!folderId && dashboard.linkId) {
    const link = await prisma.link.findUnique({
      where: { id: dashboard.linkId },
      select: { folderId: true },
    });
    folderId = link?.folderId ?? null;
  }

  if (folderId) {
    await verifyFolderAccess({
      workspace,
      userId,
      folderId,
      requiredPermission: "folders.links.write",
    });
  }
};

// PATCH /api/dashboards/[id] – update a dashboard
export const PATCH = withWorkspace(
  async ({ params, workspace, req, session }) => {
    const { id } = params;
    const existingDashboard = await getDashboardOrThrow({
      id,
      workspaceId: workspace.id,
    });
    await assertDashboardFolderAccess({
      dashboard: existingDashboard,
      workspace,
      userId: session.user.id,
    });

    const body = await req.json();
    const data = updateDashboardBodySchema.parse(body);

    const dashboard = await prisma.dashboard.update({
      where: {
        id,
      },
      data,
    });

    return NextResponse.json(dashboardSchema.parse(dashboard));
  },
  {
    requiredPermissions: ["links.write"],
  },
);

// DELETE /api/dashboards/[id] – delete a dashboard
export const DELETE = withWorkspace(
  async ({ params, workspace, session }) => {
    const { id } = params;
    const existingDashboard = await getDashboardOrThrow({
      id,
      workspaceId: workspace.id,
    });
    await assertDashboardFolderAccess({
      dashboard: existingDashboard,
      workspace,
      userId: session.user.id,
    });

    const dashboard = await prisma.dashboard.delete({
      where: {
        id,
        projectId: workspace.id,
      },
    });

    // for backwards compatibility, we'll update the link to have publicStats = false
    if (dashboard.linkId) {
      waitUntil(
        prisma.link.update({
          where: { id: dashboard.linkId },
          data: { publicStats: false },
        }),
      );
    }

    return NextResponse.json({ id });
  },
  {
    requiredPermissions: ["links.write"],
  },
);
