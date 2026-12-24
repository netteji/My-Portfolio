"use client";

import { Fragment, useEffect, useState } from "react";
import type { SiteContent } from "@/lib/content";
import { getPortfolioSections, hasSectionLink } from "@/lib/sections";
import { ExtraPortfolioSection } from "./extra-portfolio-section";
import Image from "next/image";

export function Portfolio({ content }: { content: SiteContent }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const progress = document.querySelector<HTMLElement>(".progress span");
    const header = document.querySelector<HTMLElement>("[data-header]");
    const heroName = document.querySelector<HTMLElement>(".hero-name");
    const portrait = document.querySelector<HTMLElement>(".portrait-wrap");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => { const y = scrollY; const max = document.documentElement.scrollHeight - innerHeight; if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`; header?.classList.toggle("scrolled", y > 28); if (!reduced.matches && y < innerHeight * 1.2) { if (heroName) heroName.style.transform = `translate(-50%, ${y * -.09}px)`; if (portrait) portrait.style.marginBottom = `${y * -.045}px`; } };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { update(); frame = 0; }); };
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }), { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    addEventListener("scroll", onScroll, { passive: true }); update();
    return () => { removeEventListener("scroll", onScroll); observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => { document.body.classList.toggle("menu-open", menuOpen); return () => document.body.classList.remove("menu-open"); }, [menuOpen]);
  const initials = `${content.profile.firstName[0] ?? ""}${content.profile.lastName[0] ?? ""}`;
  const sections = getPortfolioSections(content).filter(({ visible }) => visible);
  const anchors = new Set(["hero", "main", ...sections.map(({ id }) => id)]);
  const hasDestination = (url: string) => hasSectionLink(url) && (!url.startsWith("#") || anchors.has(url.slice(1)));
  const builtIn: Record<string, () => React.ReactNode> = {
    about: () => (<section className="section section-paper" id="about"><div className="shell"><header className="section-heading reveal"><h2>{content.about.title}</h2><p>{content.about.subtitle}</p></header><div className="about-grid"><figure className="about-photo reveal from-left"><Image src={content.profile.portraitUrl} alt="" width={1224} height={1272} unoptimized /><figcaption><strong>{content.about.years}</strong><span>{content.about.yearsLabel}</span></figcaption></figure><div className="about-copy reveal from-right"><p className="lede">{content.about.lead}</p><p>{content.about.body}</p><div className="facts">{content.about.stats.map((stat) => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div>{hasDestination(content.about.linkUrl) && <a className="text-link" href={content.about.linkUrl}>{content.about.linkLabel} <span>→</span></a>}</div></div></div></section>),
    journey: () => (<section className="section section-tint" id="journey"><div className="shell journey-layout"><header className="section-heading section-heading-left reveal"><h2>{content.experience.title}</h2><p>{content.experience.subtitle}</p></header><div className="timeline">{content.experiences.map((item) => <article className="timeline-item reveal" key={item.id}><span className="timeline-node" aria-hidden="true" /><div className="timeline-date">{item.period}</div><div className="timeline-card"><div className="timeline-top"><span className={`company-mark company-mark-${item.tone}`}>{item.company.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span className="tag">{item.location || "Experience"}</span></div><h3>{item.role}</h3><p className="company">{item.company}{item.location ? ` · ${item.location}` : ""}</p><p>{item.summary}</p><ul className="chip-list">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div></article>)}</div></div></section>),
    stack: () => (<section className="section section-paper" id="stack"><div className="shell"><header className="section-heading section-heading-left reveal"><h2>{content.stack.title}</h2><p>{content.stack.subtitle}</p></header><div className="stack-grid">{content.stack.items.map((item) => <article className="stack-panel reveal" key={item.id}><span className="stack-index">{item.label}</span><h3>{item.title}</h3><p>{item.description}</p><div className={`stack-line stack-line-${item.tone}`}><span /></div></article>)}</div></div></section>),
    work: () => (<section className="section section-tint" id="work"><div className="shell"><div className="work-heading reveal"><h2>{content.work.title}</h2>{hasDestination(content.work.ctaUrl) && <a className="text-link" href={content.work.ctaUrl}>{content.work.ctaLabel} <span>→</span></a>}</div><div className="projects">{content.work.projects.map((project) => <a className={`project project-${project.tone} reveal`} href={project.url} key={project.id} target={project.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer"><div className="project-meta"><span>{project.category}</span><span>{project.year}</span></div><h3>{project.title}</h3><p>{project.description}</p>{project.imageUrl ? <div className="project-visual project-image"><Image src={project.imageUrl} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" unoptimized /></div> : <ProjectVisual tone={project.tone} />}</a>)}</div></div></section>),
    writing: () => (<section className="section section-paper" id="writing"><div className="shell writing-layout"><div className="writing-intro reveal"><h2>{content.writing.title}</h2><p>{content.writing.subtitle}</p></div><div className="article-list">{content.writing.articles.filter(({ title, url }) => title.trim() && hasDestination(url)).map((article) => <a href={article.url} className="article-row reveal" key={article.id}><span className="article-date">{article.date}</span><h3>{article.title}</h3><span className="article-arrow">→</span></a>)}</div></div></section>),
    contact: () => (<section className="contact" id="contact"><div className="contact-orbit" aria-hidden="true" /><div className="shell contact-inner reveal"><p>{content.contact.prompt}</p><h2>{content.contact.title}</h2>{content.contact.email.trim() && <a className="button button-light" href={`mailto:${content.contact.email}`}>{content.contact.email}<Arrow /></a>}<div className="contact-links">{content.contact.links.map((link) => <a href={link.url} key={link.label}>{link.label}</a>)}</div></div></section>),
  };
  return <>
    <a className="skip-link" href="#main">Skip to content</a><div className="progress" aria-hidden="true"><span /></div>
    <header className={`site-header ${sections.length > 6 ? "menu-only" : ""}`} data-header>
      <div className="shell nav-shell">
        <a className="identity" href="#hero"><span className="identity-mark">{initials}</span><span><strong>{content.profile.firstName} {content.profile.lastName}</strong><small>{content.profile.shortRole}</small></span></a>
        {sections.length > 0 && <>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {sections.map(({ id, label }) => <a key={id} className={id === "contact" ? "button button-dark nav-contact" : undefined} href={`#${id}`}>{id === "contact" ? "Let's talk" : label}</a>)}
          </nav>
          <div className="nav-actions">
            <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
          </div>
        </>}
      </div>
      {sections.length > 0 && (
        <nav className={`mobile-menu ${menuOpen ? "open" : ""}`} id="mobile-menu" aria-label="Section navigation" inert={!menuOpen}>
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
      )}
    </header>
    <main id="main">
      <section className="hero" id="hero"><div className="hero-orbit" aria-hidden="true" /><div className="hero-name" aria-label={`${content.profile.firstName} ${content.profile.lastName}`}><span className="name-left">{content.profile.firstName}</span><span className="name-right">{content.profile.lastName}</span></div><div className="portrait-wrap"><div className="portrait-halo" aria-hidden="true" /><Image src={content.profile.portraitUrl} alt={`Portrait of ${content.profile.firstName} ${content.profile.lastName}`} width={1224} height={1272} className="portrait" priority unoptimized /></div><div className="hero-copy"><p className="availability"><span /> {content.profile.availability}</p><h1>{content.profile.headline}</h1><p>{content.profile.intro}</p>{hasDestination(content.profile.primaryCtaUrl) && <a className="button button-dark" href={content.profile.primaryCtaUrl}>{content.profile.primaryCta} <Arrow /></a>}</div><div className="social-rail">{content.socialLinks.map((link) => <a href={link.url} key={link.label} target={link.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{link.label}<span>↗</span></a>)}</div>{sections[0] && <a className="scroll-cue" href={`#${sections[0].id}`} aria-label={`Scroll to ${sections[0].label}`}><span /></a>}</section>
      {sections.map(({ id, extra }) => extra
        ? <ExtraPortfolioSection key={id} section={extra} />
        : <Fragment key={id}>{builtIn[id]?.()}</Fragment>)}
    </main><footer><div className="shell"><span>{content.footer}</span><a href="#hero">Back to top</a></div></footer>
  </>;
}

function Arrow() { return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 6l4 4-4 4" /></svg>; }
function ProjectVisual({ tone }: { tone: "coral" | "indigo" | "mint" }) {
  if (tone === "indigo") return <div className="project-visual project-visual-code"><div className="code-window"><div><span /><span /><span /></div><pre>{`deploy / production\ntests       passed\npreview     ready\nrelease     queued`}</pre></div></div>;
  if (tone === "mint") return <div className="project-visual project-visual-receipt"><div className="receipt"><b>COMMON GOODS</b><span>Order #0418</span><hr /><p>Roasted coffee × 2</p><p>Canvas tote × 1</p><hr /><strong>Total&nbsp;&nbsp;$48.00</strong></div></div>;
  return <div className="project-visual"><div className="phone"><div className="phone-bar" /><div className="metric"><small>Today</small><strong>86%</strong></div><div className="mini-bars"><i /><i /><i /><i /><i /></div></div></div>;
}
