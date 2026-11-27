import React from "react";
import { getClientSession } from "@/lib/client-session";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import PortalMilestonesClient from "./portal-milestones-client";

export default async function ClientMilestonesPage() {
  const session = await getClientSession();

  if (!session) return null;

  const project = await prisma.project.findFirst({
    where: {
      id: session.projectId,
      agencyId: session.agencyId,
      clientId: session.clientId,
    },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
      milestones: {
        include: {
          payments: true,
          tasks: {
            include: {
              assignee: {
                select: {
                  id: true,
                  name: true,
                  avatarUrl: true,
                },
              },
            },
            orderBy: {
              createdAt: "asc",
            },
          },
          messages: {
            include: {
              senderUser: {
                select: {
                  id: true,
                  name: true,
                  avatarUrl: true,
                  role: true,
                },
              },
              senderClient: {
                select: {
                  id: true,
                  name: true,
                  avatarUrl: true,
                },
              },
            },
            orderBy: {
              createdAt: "asc",
            },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
  });

  if (!project) return null;

  return (
    <PortalMilestonesClient
      initialMilestones={project.milestones as any}
      clientInfo={project.client}
    />
  );
}
