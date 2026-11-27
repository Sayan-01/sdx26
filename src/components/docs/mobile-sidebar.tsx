"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOCS_DATA } from "@/lib/docs-data";
import Logo from "@/components/global/logo";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export default function DocsMobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Automatically close sidebar whenever pathname changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open documentation navigation menu"
          className="lg:hidden z-20 inline-flex items-center justify-center p-1.25 rounded-lg border-2 text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
        >
          <Menu className="h-4 w-4" />
        </button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-[300px] sm:w-[350px] p-0 bg-[#0d0e12] border-r border-zinc-800/80 text-zinc-200 flex flex-col gap-0 shadow-2xl"
      >
        {/* Header */}
        <SheetHeader className="p-4 sm:p-5 border-b border-zinc-800/80 flex flex-row items-center gap-2 space-y-0 text-left">
          <div className="flex items-center gap-1.5">
            <Logo fullName={true} />
            <span className="text-xs font-semibold text-zinc-400 px-1.5 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">
              Docs
            </span>
          </div>
          <SheetTitle className="sr-only">Documentation Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Navigate through SDX26 documentation guides and API references.
          </SheetDescription>
        </SheetHeader>

        {/* Quick Nav Tabs for Mobile */}
        <div className="px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/30 flex items-center gap-2">
          <Link
            href="/docs/introduction"
            onClick={() => setOpen(false)}
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
          >
            Guides
          </Link>
          <Link
            href="/docs/api-auth"
            onClick={() => setOpen(false)}
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors"
          >
            API
          </Link>
          <Link
            href="/docs/contact"
            onClick={() => setOpen(false)}
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors"
          >
            Contact
          </Link>
        </div>

        {/* Documentation Categories & Links */}
        <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-7 scrollbar-hide">
          {DOCS_DATA.map((category) => (
            <div key={category.title} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-3 w-3 text-indigo-400/70" />
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  {category.title}
                </h4>
              </div>
              <div className="space-y-1 ml-1 border-l border-zinc-800/60 pl-2">
                {category.items.map((item) => {
                  const href = `/docs/${item.slug}`;
                  const isActive = pathname === href;

                  return (
                    <Link
                      key={item.slug}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block px-3 py-1.5 text-sm rounded-lg transition-all duration-200",
                        isActive
                          ? "bg-indigo-500/15 text-indigo-300 font-medium shadow-xs"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                      )}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Mobile Footer / Dashboard CTA */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/80">
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center w-full px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-bold hover:bg-zinc-200 transition-colors shadow-sm"
          >
            Agency Dashboard
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
