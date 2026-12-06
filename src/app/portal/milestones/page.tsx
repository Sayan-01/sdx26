import React from "react";
import { getClientSession } from "@/lib/client-session";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import PortalMilestonesClient from "./portal-milestones-client";
import { getClientProject } from "@server/projects";

export default async function ClientMilestonesPage() {
  const session = await getClientSession();

  if (!session) return null;

  const project = await getClientProject(session.projectId,session.agencyId,session.clientId)

  if (!project) return null;

  return (
    <PortalMilestonesClient
      initialMilestones={JSON.parse(JSON.stringify(project.project?.milestones))}
      clientInfo={project.project?.client}
    />
  );
}
