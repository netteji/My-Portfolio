import type { SiteContent } from "@/lib/content";

export const defaultContent: SiteContent = {
  seo: {
    title: "Alex Morgan — Software Engineer",
    description: "Product-minded software engineer building resilient mobile and web systems.",
  },
  profile: {
    firstName: "ALEX",
    lastName: "MORGAN",
    shortRole: "Software Engineer",
    availability: "Available for select projects",
    headline: "Software engineer shaping useful digital systems.",
    intro: "I build fast, resilient products across mobile and web—then make the complex parts feel inevitable.",
    portraitUrl: "/assets/hero-portrait.png",
    primaryCta: "Explore selected work",
    primaryCtaUrl: "#work",
  },
  socialLinks: [
    { label: "GitHub", url: "https://github.com/" },
    { label: "LinkedIn", url: "https://linkedin.com/" },
    { label: "Email", url: "mailto:hello@example.com" },
  ],
  about: {
    title: "Engineering with curiosity, clarity, and craft.",
    subtitle: "A product-minded engineer who cares equally about systems, details, and the people using them.",
    lead: "I turn ambitious product ideas into maintainable software—from the first sketch to the systems that keep it running.",
    body: "My work spans mobile architecture, web platforms, design systems, and developer tooling. I enjoy the hard middle: translating competing constraints into something teams can confidently ship.",
    years: "5+ years",
    yearsLabel: "building production products",
    linkLabel: "See how I got here",
    linkUrl: "#journey",
    stats: [
      { value: "24", label: "products shipped" },
      { value: "12", label: "open-source projects" },
      { value: "4", label: "platform ecosystems" },
    ],
  },
  experience: {
    title: "A career built through increasingly harder problems.",
    subtitle: "Experience, education, and the responsibilities that shaped the work.",
  },
  experiences: [
    { id: "northstar", period: "2024 — now", role: "Senior Software Engineer", company: "Northstar Labs", location: "Remote", summary: "Leading mobile platform architecture and building shared product systems used across three customer-facing applications.", tags: ["TypeScript", "React Native", "Platform architecture"], tone: "coral" },
    { id: "fieldday", period: "2021 — 2024", role: "Product Engineer", company: "Fieldday Digital", location: "London", summary: "Shipped web and mobile products for early-stage teams while evolving a reusable delivery system for design and engineering.", tags: ["React", "Node.js", "Design systems"], tone: "indigo" },
    { id: "school", period: "2017 — 2021", role: "B.Sc. Computer Science", company: "City School of Technology", location: "", summary: "Focused on distributed systems, human-computer interaction, and the fundamentals behind dependable software.", tags: ["Algorithms", "Systems", "HCI"], tone: "mint" },
  ],
  stack: {
    title: "A practical stack for complete products.",
    subtitle: "Tools are chosen for the problem, but these are the systems I reach for most often.",
    items: [
      { id: "mobile", label: "Mobile", title: "Native-feeling experiences", description: "React Native, Swift, Kotlin, Expo, offline-first state, and performance profiling.", tone: "coral" },
      { id: "web", label: "Web", title: "Fast product interfaces", description: "React, TypeScript, Next.js, semantic HTML, resilient CSS, accessibility, and motion.", tone: "indigo" },
      { id: "systems", label: "Systems", title: "Backends that stay legible", description: "Node.js, PostgreSQL, APIs, queues, observability, and pragmatic cloud infrastructure.", tone: "mint" },
      { id: "practice", label: "Practice", title: "Teams that ship confidently", description: "Architecture reviews, design systems, testing strategy, CI/CD, and technical mentoring.", tone: "ink" },
    ],
  },
  work: {
    title: "Selected work with measurable edges.",
    ctaLabel: "Discuss a project",
    ctaUrl: "#contact",
    projects: [
      { id: "pulse", category: "Mobile platform", year: "2025", title: "Pulse", description: "A calm operational workspace that turns high-volume field data into focused daily action.", url: "#contact", imageUrl: "", tone: "coral" },
      { id: "relay", category: "Developer tooling", year: "2024", title: "Relay", description: "A visual release system that gives product teams one source of truth from branch to production.", url: "#contact", imageUrl: "", tone: "indigo" },
      { id: "goods", category: "Commerce system", year: "2023", title: "Common Goods", description: "An offline-capable retail toolkit that keeps independent shops moving through unreliable networks.", url: "#contact", imageUrl: "", tone: "mint" },
    ],
  },
  writing: {
    title: "Notes from inside the work.",
    subtitle: "Short, practical writing about architecture, product decisions, and building better teams.",
    articles: [
      { id: "offline", date: "Apr 2026", title: "Offline first is a product decision", url: "#contact" },
      { id: "systems", date: "Jan 2026", title: "Design systems after the component library", url: "#contact" },
      { id: "review", date: "Oct 2025", title: "The useful part of an architecture review", url: "#contact" },
    ],
  },
  contact: {
    prompt: "Have a hard product problem?",
    title: "Let's make it feel simple.",
    email: "hello@example.com",
    links: [
      { label: "GitHub", url: "https://github.com/" },
      { label: "LinkedIn", url: "https://linkedin.com/" },
      { label: "Read.cv", url: "https://read.cv/" },
    ],
  },
  footer: "© 2026 Alex Morgan",
};
