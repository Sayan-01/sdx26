import React from "react";
import Link from "next/link";
import Logo from "../global/logo";
import { Linkedin, Twitter } from "lucide-react";

export default function Footer() {
  const cols = [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/#capabilities" },
        { label: "Workflow", href: "/#workflow" },
        { label: "Pricing", href: "/#pricing" },
        { label: "Client Portal", href: "/docs/client-portal-overview" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/#about" },
        { label: "Blog", href: "/blog" },
        { label: "Contact", href: "/docs/contact" },
        { label: "Security", href: "/docs/security" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Docs", href: "/docs" },
        { label: "Client Security", href: "/docs/client-privacy-security" },
      ],
    },
  ];

  return (
    <footer>
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo fullName={true} />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">The professional workspace for modern agencies and their clients. Built to scale your collaboration.</p>
          </div>
          <div className="grid grid-cols-3 gap-8 lg:col-span-7">
            {cols.map((c) => (
              <div key={c.title}>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{c.title}</div>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© 2026 SDX26 Inc. All rights reserved. @Sayan_Das</span>
          <div className="flex items-center gap-4 max-sm:w-full justify-center">
            <Link
              href="https://x.com/sayandas_dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (formerly Twitter)"
              className="text-muted-foreground transition-colors hover:text-foreground border rounded-full p-2 border-zinc-700"
            >
              <Twitter className="h-4 w-4" />
            </Link>
            <Link
              href="https://www.linkedin.com/company/sdx26/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-muted-foreground transition-colors hover:text-foreground border rounded-full p-2 border-zinc-700"
            >
              <Linkedin className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
