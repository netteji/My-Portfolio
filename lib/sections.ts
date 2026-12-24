import type { ExtraSection, SectionItem, SectionLayout, SiteContent } from "./content";

const builtInSections = {
  about: "About",
  journey: "Experience",
  stack: "Skills",
  work: "Projects",
  writing: "Writing",
  contact: "Contact",
} as const;

export type BuiltInSectionId = keyof typeof builtInSections;

export function isPublicLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function hasSectionLink(value: string) {
  return /^#[a-z0-9-]+$/i.test(value) || /^\/(?![/\\])/.test(value) || isPublicLink(value);
}

export function isCompleteItem(section: ExtraSection, item: SectionItem) {
  if (!item.title.trim()) return false;
  const body = Boolean(item.body.trim());
  const link = isPublicLink(item.url);
  const image = isPublicLink(item.imageUrl);

  switch (section.kind) {
    case "repositories": return link;
    case "testimonials": return body;
    case "blog": return body || link;
    default: return body || link || image;
  }
}

export function getSectionLayout(content: SiteContent): SectionLayout {
  const extra = content.sections?.extra ?? [];
  const ids = [...Object.keys(builtInSections), ...extra.map(({ id }) => id)];
  const available = new Set(ids);
  const order = [...new Set([...(content.sections?.order ?? []), ...ids])]
    .filter((id) => available.has(id));
  return { order, extra };
}

export function getPortfolioSections(content: SiteContent) {
  const layout = getSectionLayout(content);
  const hasContent: Record<BuiltInSectionId, boolean> = {
    about: Boolean(content.about.lead.trim() || content.about.body.trim() || content.about.stats.some(({ value }) => value.trim())),
    journey: content.experiences.some(({ role, company, summary }) => role.trim() && (company.trim() || summary.trim())),
    stack: content.stack.items.some(({ title, description }) => title.trim() && description.trim()),
    work: content.work.projects.some(({ title, description, imageUrl, url }) => title.trim() && (description.trim() || imageUrl.trim() || isPublicLink(url))),
    writing: content.writing.articles.some(({ title, url }) => title.trim() && hasSectionLink(url)),
    contact: Boolean(content.contact.email.trim() || content.contact.links.some(({ url }) => isPublicLink(url))),
  };
  const extraById = new Map(layout.extra.map((section) => [section.id, section]));
  return layout.order.map((id) => {
    const extra = extraById.get(id);
    if (extra) {
      const items = extra.items.filter((item) => isCompleteItem(extra, item));
      return { id, label: extra.title.trim(), visible: Boolean(extra.title.trim() && items.length), extra: { ...extra, items } };
    }
    const builtInId = id as BuiltInSectionId;
    return { id, label: builtInSections[builtInId], visible: hasContent[builtInId], extra: undefined };
  });
}
