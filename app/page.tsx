import type { Metadata } from "next";
import { getPublishedContent } from "@/lib/supabase/content";
import { Portfolio } from "@/components/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedContent();
  return { title: content.seo.title, description: content.seo.description };
}

export default async function HomePage() {
  const content = await getPublishedContent();
  return <Portfolio content={content} />;
}
