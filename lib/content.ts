export type LinkItem = { label: string; url: string };
export type StatItem = { value: string; label: string };
export type ExperienceItem = { id: string; period: string; role: string; company: string; location: string; summary: string; tags: string[]; tone: "coral" | "indigo" | "mint" };
export type StackItem = { id: string; label: string; title: string; description: string; tone: "coral" | "indigo" | "mint" | "ink" };
export type ProjectItem = { id: string; category: string; year: string; title: string; description: string; url: string; imageUrl: string; tone: "coral" | "indigo" | "mint" };
export type ArticleItem = { id: string; date: string; title: string; url: string };

export const extraSectionKinds = {
  blog: "Blog",
  repositories: "Public repositories",
  certificates: "Certificates",
  testimonials: "Testimonials",
  custom: "Custom section",
} as const;
export type ExtraSectionKind = keyof typeof extraSectionKinds;
export type SectionItem = {
  id: string;
  title: string;
  detail: string;
  body: string;
  url: string;
  imageUrl: string;
};
export type ExtraSection = {
  id: string;
  kind: ExtraSectionKind;
  title: string;
  items: SectionItem[];
};
export type SectionLayout = {
  order: string[];
  extra: ExtraSection[];
};

export type SiteContent = {
  seo: { title: string; description: string };
  profile: { firstName: string; lastName: string; shortRole: string; availability: string; headline: string; intro: string; portraitUrl: string; primaryCta: string; primaryCtaUrl: string };
  socialLinks: LinkItem[];
  about: { title: string; subtitle: string; lead: string; body: string; years: string; yearsLabel: string; linkLabel: string; linkUrl: string; stats: StatItem[] };
  experience: { title: string; subtitle: string };
  experiences: ExperienceItem[];
  stack: { title: string; subtitle: string; items: StackItem[] };
  work: { title: string; ctaLabel: string; ctaUrl: string; projects: ProjectItem[] };
  writing: { title: string; subtitle: string; articles: ArticleItem[] };
  contact: { prompt: string; title: string; email: string; links: LinkItem[] };
  footer: string;
  sections?: SectionLayout;
};

export type ContentRow = {
  id: string;
  content: SiteContent;
  published: boolean;
  updated_at: string;
  updated_by: string | null;
};
