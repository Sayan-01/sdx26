import React from "react";
import { getClientSession } from "@/lib/client-session";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import PortalFilesClient from "./portal-files-client";

import { getPortalFilesByProjectId } from "@server/projects";

export default async function ClientFilesPage() {
  const session = await getClientSession();

  if (!session) return null;

  const project = await prisma.project.findFirst({
    where: {
      id: session.projectId,
      agencyId: session.agencyId,
      clientId: session.clientId,
    },
  });

  if (!project) return null;

  const result = await getPortalFilesByProjectId(project.id, session.agencyId);
  const rawFiles = result.files || [];

  return <PortalFilesClient rawFiles={rawFiles as any} />;
}
