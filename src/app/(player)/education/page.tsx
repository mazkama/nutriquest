import { EducationLibrary } from "@/features/education/EducationLibrary";
import { getPublishedArticles } from "@/lib/content/catalog";

export default async function EducationPage() {
  return <EducationLibrary articles={await getPublishedArticles()} />;
}
