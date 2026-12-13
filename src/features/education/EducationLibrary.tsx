"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import type { EducationCategory, EducationalArticle } from "@/types";
import { EDUCATION_CATEGORY_LABELS, formatDateID } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const CATEGORIES = Object.keys(
  EDUCATION_CATEGORY_LABELS
) as EducationCategory[];

export function EducationLibrary({ articles }: { articles: EducationalArticle[] }) {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<
    EducationCategory | "all"
  >("all");

  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      selectedCategory === "all" || article.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.summary.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="nq-card-soft p-5 sm:p-6 space-y-4">
        <Badge variant="green">
          <BookOpen className="h-3.5 w-3.5" />
          Perpustakaan Edukasi Gizi Balita
        </Badge>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#26352B]">
            Materi Edukasi Ibu &amp; Balita
          </h1>
          <p className="mt-1 text-sm sm:text-base font-semibold text-[#5A6D60]">
            8 kategori materi gizi balita yang dapat dikelola melalui Admin
            Dashboard sesuai referensi resmi pemilik proyek.
          </p>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5A6D60]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik, misal: picky eater, sayur..."
            className="pl-11"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "border-[#55A66F] bg-[#55A66F] text-white"
                : "border-[#DCE6D5] bg-white text-[#5A6D60] hover:border-[#55A66F]"
            }`}
          >
            Semua Kategori (8)
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "border-[#55A66F] bg-[#55A66F] text-white"
                  : "border-[#DCE6D5] bg-white text-[#5A6D60] hover:border-[#55A66F]"
              }`}
            >
              {EDUCATION_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center space-y-2">
            <p className="text-3xl">🔍</p>
            <p className="text-lg font-black text-[#26352B]">
              Materi tidak ditemukan
            </p>
            <p className="text-sm font-semibold text-[#5A6D60]">
              Coba kata kunci lain atau pilih &ldquo;Semua Kategori&rdquo;.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredArticles.map((article) => (
            <Link
              key={article.id}
              href={`/education/${article.slug}`}
              className="group block"
            >
              <Card className="h-full transition-all group-hover:border-[#55A66F]">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="green">
                      {EDUCATION_CATEGORY_LABELS[article.category]}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A6D60]">
                      <Clock className="h-3.5 w-3.5" />
                      {article.readTimeMinutes} mnt baca
                    </span>
                  </div>
                  <CardTitle className="pt-2 group-hover:text-[#55A66F]">
                    {article.title}
                  </CardTitle>
                  <CardDescription>{article.summary}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs font-extrabold text-[#55A66F]">
                  <span className="text-[#8A9C90]">
                    Terbit {article.publishedAt ? formatDateID(article.publishedAt) : ""}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Baca Artikel
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
