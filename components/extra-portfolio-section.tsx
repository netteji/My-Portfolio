import Image from "next/image";
import type { ExtraSection } from "@/lib/content";
import { isPublicLink } from "@/lib/sections";

const linkLabels = {
  blog: "Read on original site",
  repositories: "View repository",
  certificates: "View credential",
  testimonials: "View profile",
  custom: "Open link",
};

export function ExtraPortfolioSection({ section }: { section: ExtraSection }) {
  return (
    <section className="section section-paper extra-section" id={section.id}>
      <div className="shell">
        <header className="section-heading section-heading-left reveal"><h2>{section.title}</h2></header>
        <div className="extra-entries">
          {section.items.map((item) => (
            <article key={item.id} className="extra-entry reveal">
              {isPublicLink(item.imageUrl) && (
                <Image src={item.imageUrl} alt={section.kind === "certificates" ? item.title : ""} width={880} height={540} unoptimized />
              )}
              {section.kind === "testimonials" ? (
                <figure className="extra-testimonial">
                  <blockquote>{item.body}</blockquote>
                  <figcaption><strong>{item.title}</strong>{item.detail && <span>{item.detail}</span>}</figcaption>
                </figure>
              ) : (
                <>
                  {item.detail && <p className="extra-detail">{item.detail}</p>}
                  <h3>{item.title}</h3>
                  {item.body && (section.kind === "blog" ? (
                    <details><summary>Read post</summary><p className="extra-body">{item.body}</p></details>
                  ) : <p className="extra-body">{item.body}</p>)}
                </>
              )}
              {isPublicLink(item.url) && (
                <a className="text-link" href={item.url} target="_blank" rel="noreferrer">
                  {linkLabels[section.kind]} <span aria-hidden="true">↗</span>
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
