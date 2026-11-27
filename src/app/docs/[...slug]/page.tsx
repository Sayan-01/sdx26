import React from "react";
import { notFound } from "next/navigation";
import { DOCS_DATA } from "@/lib/docs-data";
import { DocContentRenderer } from "@/components/docs/content-renderer";
import TableOfContents from "@/components/docs/table-of-contents";
import { ChevronRight } from "lucide-react";

export async function generateStaticParams() {
  const params = [];
  for (const category of DOCS_DATA) {
    for (const item of category.items) {
      params.push({ slug: [item.slug] });
    }
  }
  return params;
}

export default async function DocPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const currentSlug = slug[slug.length - 1];
  
  let currentDoc = null;
  let currentCategory = null;

  for (const category of DOCS_DATA) {
    const item = category.items.find((i) => i.slug === currentSlug);
    if (item) {
      currentDoc = item;
      currentCategory = category;
      break;
    }
  }

  if (!currentDoc || !currentCategory) {
    notFound();
  }

  return (
    <div className="flex gap-12 relative">
      <div className="flex-1 min-w-0">
        {/* Breadcrumbs */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500 mb-8">
          <span>Docs</span>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span>{currentCategory.title}</span>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-indigo-400">{currentDoc.title}</span>
        </div>

        {/* Hero Section */}
        <div className="space-y-4 mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            {currentDoc.title}
          </h1>
          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl">
            {currentDoc.description}
          </p>
        </div>

        <DocContentRenderer content={currentDoc.content} />

        {/* Footer Navigation */}
        <div className="mt-20 pt-8 border-t border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-xs text-zinc-500 font-medium">Last updated: Nov 28, 2026</p>
        </div>
      </div>
      
      {/* Right Sidebar - TOC */}
      <TableOfContents />
    </div>
  );
}
