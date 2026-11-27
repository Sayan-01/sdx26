import React from "react";
import { getClientSession } from "@/lib/client-session";
import { SidebarComp } from "@/components/global/sidebar-comp";
import { Bell, MessageSquare, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/db";
import { headers } from "next/headers";
import { Roboto_Mono } from "next/font/google";

const roboto_Mono = Roboto_Mono({ subsets: ["latin"] });


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Portal | SDX26",

  description: "Access your projects, track milestones, review deliverables, manage files, and stay updated with your agency through SDX26 Client Portal.",

  applicationName: "SDX26",

  openGraph: {
    type: "website",
    siteName: "SDX26",
    title: "Client Portal | SDX26",
    description: "Your dedicated workspace to track projects, milestones, deliverables, files, and updates with your agency.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SDX26 Client Portal",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Client Portal | SDX26",
    description: "Your dedicated workspace to track projects, milestones, deliverables, and updates.",
    images: ["/og-image.png"],
  },

  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};


export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const currentPath = headersList.get("x-pathname") || "";

  // Check if current route is an invitation token entry page (e.g. /portal/[token])
  const portalRoutes = [
    "/portal/dashboard",
    "/portal/onboarding",
    "/portal/milestones",
    "/portal/files",
    "/portal/scope",
    "/portal/payments",
    "/portal/help",
    "/portal/settings",
  ];

  const isPortalSubroute = portalRoutes.some(
    (route) => currentPath === route || currentPath.startsWith(route + "/")
  );

  // If visiting the token entry route, render children standalone (no sidebar)
  if (!isPortalSubroute) {
    return <>{children}</>;
  }

  const session = await getClientSession();

  // If no session exists when trying to access a portal subpage
  if (!session) {
    return (
      <div className={`flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-zinc-100 ${roboto_Mono.className}`}>
        <div className="max-w-md w-full border border-zinc-800 bg-[#151518] p-8 rounded-2xl text-center space-y-4 shadow-2xl">
          <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">Portal Access Required</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            No active client session was found. Please open the invitation link sent to your email to access your client portal.
          </p>
        </div>
      </div>
    );
  }

  // Tenant Validation: Ensure client matches subdomain agency context
  const agencyIdHeader = headersList.get("x-agency-id");
  if (agencyIdHeader && session.agencyId !== agencyIdHeader) {
    return (
      <div className={`flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-zinc-100 ${roboto_Mono.className}`}>
        <div className="max-w-md w-full border border-red-900/40 bg-[#151518] p-8 rounded-2xl text-center space-y-4 shadow-2xl">
          <h2 className="text-lg font-bold text-red-400">Tenant Mismatch</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Your session belongs to a different agency portal. Please check the portal link provided by your agency.
          </p>
        </div>
      </div>
    );
  }

  // Session exists, fetch current project details
  const project = await prisma.project.findFirst({
    where: {
      id: session.projectId,
      agencyId: session.agencyId,
      clientId: session.clientId,
    },
    include: {
      client: true,
    },
  });

  if (!project) {
    return (
      <div className={`flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-zinc-100 ${roboto_Mono.className}`}>
        <div className="max-w-md w-full border border-zinc-800 bg-[#151518] p-8 rounded-2xl text-center space-y-4 shadow-2xl">
          <h2 className="text-lg font-bold text-white">Project Not Found</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            The project associated with your account was not found or may have been archived.
          </p>
        </div>
      </div>
    );
  }

  const clientSidebarNav = [
    {
      title: "Dashboard",
      href: "/portal/dashboard",
      icon: "LayoutDashboard",
    },
    {
      title: "Onboarding",
      href: "/portal/onboarding",
      icon: "CheckSquare",
    },
    {
      title: "Milestones",
      href: "/portal/milestones",
      icon: "Milestone",
    },
    {
      title: "Files",
      href: "/portal/files",
      icon: "FileText",
    },
    {
      title: "Scope & Changes",
      href: "/portal/scope",
      icon: "AlertCircle",
    },
    {
      title: "Payments",
      href: "/portal/payments",
      icon: "CreditCard",
    },
  ];

  const clientSidebarUtils = [
    {
      title: "Help",
      href: "/portal/help",
      icon: "HelpCircle",
    },
    {
      title: "Settings",
      href: "/portal/settings",
      icon: "Settings",
    },
    {
      title: "Logout",
      href: "/logout",
      icon: "LogOut",
    },
  ];

  return (
    <div className={`flex h-dvh bg-zinc-900/80 ${roboto_Mono.className}`}>
      <aside className="md:w-[260px]">
        <SidebarComp
          userId={session.clientId}
          defaultOption={true}
          sidebarNav={clientSidebarNav}
          sidebarUtils={clientSidebarUtils}
          upgradeCard={false}
        />
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col pt-[64px] md:pt-0 flex-1 relative overflow-auto border-l-2 border-dashed border-dashboard-border">
        {/* Unified Top Header */}
        <header className="border-b-2 border-dashed border-dashboard-border max-md:fixed top-0 z-40 flex items-center h-16 md:px-6 px-5 justify-between">
          {(() => {
            const statusStyles: Record<string, { dot: string; badge: string }> = {
              ACTIVE:    { dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]",   badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" },
              PENDING:   { dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]",     badge: "border-amber-500/20 bg-amber-500/10 text-amber-400" },
              ON_HOLD:   { dot: "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.5)]",    badge: "border-orange-500/20 bg-orange-500/10 text-orange-400" },
              COMPLETED: { dot: "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]",      badge: "border-blue-500/20 bg-blue-500/10 text-blue-400" },
              ARCHIVED:  { dot: "bg-zinc-400 shadow-[0_0_8px_rgba(161,161,170,0.4)]",     badge: "border-zinc-500/20 bg-zinc-500/10 text-zinc-400" },
            };
            const s = statusStyles[project.status] ?? statusStyles["ACTIVE"];
            return (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-200">
                  <div className={`h-2 w-2 rounded-full animate-pulse ${s.dot} mt-0.5`} />
                  {project.name}
                </div>
                <span className="text-zinc-600">/</span>
                <span className="text-xs text-zinc-400">{project.client.company || project.client.name}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${s.badge}`}>
                  {project.status.replace("_", " ")}
                </span>
              </div>
            );
          })()}
          <div className="flex items-center gap-4">
            <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#19191b] border border-dashboard-border text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all relative">
              <Bell className="h-4 w-4" />
              <div className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-indigo-500 border-2 border-[#151518]" />
            </button>
            <div className="h-8 w-px bg-dashboard-border" />
            <Button
              variant="outline"
              className="border-dashboard-border bg-[#19191b] hover:bg-zinc-800 gap-2 h-10 px-5 text-xs font-bold uppercase tracking-widest rounded-xl transition-all text-zinc-200"
            >
              <MessageSquare className="h-4 w-4 text-indigo-400" />
              Assistant
            </Button>
          </div>
        </header>
        {/* Page Main Content */}
        <main className="box h-[calc(100vh-64px)] overflow-y-auto flex box p-4 md:p-5 lg:p-6">
          <div className="mx-auto w-full h-full flex flex-col min-h-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
