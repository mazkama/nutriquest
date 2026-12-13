import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock, FileCheck2 } from "lucide-react";
import { EDUCATION_CATEGORY_LABELS, formatDateID } from "@/lib/utils";
import { getPublishedArticles } from "@/lib/content/catalog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EducationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article] = await getPublishedArticles(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/education"
        className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-extrabold text-[#5A6D60] border border-[#DCE6D5] hover:text-[#26352B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Perpustakaan Edukasi
      </Link>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="green">
              <BookOpen className="h-3.5 w-3.5" />
              {EDUCATION_CATEGORY_LABELS[article.category]}
            </Badge>
            <Badge variant="neutral">
              <Clock className="h-3.5 w-3.5" />
              {article.readTimeMinutes} menit baca
            </Badge>
            <span className="text-xs font-bold text-[#8A9C90]">
              {article.publishedAt ? formatDateID(article.publishedAt) : ""}
            </span>
          </div>
          <CardTitle className="text-2xl sm:text-3xl leading-snug">
            {article.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="rounded-2xl bg-[#FFF9ED] border-2 border-[#E9EFE0] p-4 text-sm sm:text-base font-bold text-[#26352B]">
            {article.summary}
          </div>

          <div className="space-y-4 text-base leading-relaxed font-semibold text-[#26352B]">
            {article.content.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-2xl border-2 border-dashed border-[#A8D5A2] bg-[#FAFBF8] p-4 text-xs sm:text-sm font-bold text-[#5A6D60] flex items-start gap-2.5">
            <FileCheck2 className="h-5 w-5 shrink-0 text-[#55A66F]" />
            <div>
              <p className="text-[#26352B] font-extrabold">
                Referensi
              </p>
              <p>{article.sourceReference}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
