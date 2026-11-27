import React from "react";
import { getClientSession } from "@/lib/client-session";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import PortalScopeClient, { PortalScopeRequest } from "./portal-scope-client";

export default async function ClientScopePage() {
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

  const requests = await prisma.changeRequest.findMany({
    where: {
      projectId: project.id,
    },
    include: {
      convertedMilestone: {
        select: {
          id: true,
          title: true,
          status: true,
          amount: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <PortalScopeClient
      projectId={project.id}
      initialRequests={requests as unknown as PortalScopeRequest[]}
    />
  );
}
