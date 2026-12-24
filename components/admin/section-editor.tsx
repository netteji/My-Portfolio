"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { MediaUploader } from "./media-uploader";
import { extraSectionKinds } from "@/lib/content";
import type { ExtraSectionKind, ExtraSection, SectionItem, SectionLayout, SiteContent } from "@/lib/content";
import { getPortfolioSections, getSectionLayout, isCompleteItem } from "@/lib/sections";

const entryFields = {
  blog: { entry: "post", title: "Post title", detail: "Publish date", body: "Post body", url: "External post URL" },
  repositories: { entry: "repository", title: "Repository name", detail: "Language or technology", body: "Description", url: "Public repository URL" },
  certificates: { entry: "certificate", title: "Certificate name", detail: "Issuer and date", body: "Description", url: "Credential URL" },
  testimonials: { entry: "testimonial", title: "Name", detail: "Role or organization", body: "Testimonial", url: "Profile URL" },
  custom: { entry: "item", title: "Item title", detail: "Subtitle", body: "Content", url: "Link URL" },
} satisfies Record<ExtraSectionKind, Record<string, string>>;

export function SectionEditor({ content, onChange }: { content: SiteContent; onChange: (layout: SectionLayout) => void }) {
  const [kind, setKind] = useState<ExtraSectionKind>("blog");
  const [selected, setSelected] = useState<string>();
  const layout = getSectionLayout(content);
  const order = getPortfolioSections(content);
  const section = layout.extra.find(({ id }) => id === selected);

  function addSection() {
    const id = `section-${crypto.randomUUID()}`;
    const title = kind === "custom" ? "" : extraSectionKinds[kind];
    onChange({ order: [...layout.order, id], extra: [...layout.extra, { id, kind, title, items: [] }] });
    setSelected(id);
  }

  function move(index: number, offset: number) {
    const ids = [...layout.order];
    const target = index + offset;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    onChange({ ...layout, order: ids });
  }

  function updateSection(next: ExtraSection) {
    onChange({ ...layout, extra: layout.extra.map((item) => item.id === next.id ? next : item) });
  }

  function removeSection(id: string) {
    onChange({ order: layout.order.filter((key) => key !== id), extra: layout.extra.filter((item) => item.id !== id) });
    setSelected(undefined);
  }

  return (
    <div className="editor-section sections-editor">
      <div className="editor-intro">
        <div><h2>Portfolio order</h2><p>The navigation and public page follow this same order. Empty sections stay hidden.</p></div>
      </div>
      <ol className="section-order">
        {order.map(({ id, label, visible, extra }, index) => (
          <li key={id}>
            <div><strong>{label || "Untitled section"}</strong><small>{visible ? "Shown when published" : "Hidden until content is added"}</small></div>
            <div className="section-order-actions">
              {extra && <button type="button" className="admin-button secondary compact" aria-expanded={selected === id} onClick={() => setSelected(selected === id ? undefined : id)}>Edit</button>}
              <div className="section-move">
                <button type="button" className="admin-button secondary compact" disabled={index === 0} aria-label={`Move ${label || "section"} up`} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                <button type="button" className="admin-button secondary compact" disabled={index === order.length - 1} aria-label={`Move ${label || "section"} down`} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="section-add">
        <label className="editor-field">Section type
          <select value={kind} onChange={(event) => setKind(event.target.value as ExtraSectionKind)}>
            {Object.entries(extraSectionKinds).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <button type="button" className="admin-button secondary" disabled={layout.extra.length >= 30} onClick={addSection}><Plus size={16} /> Add section</button>
      </div>
      {section && <ExtraSectionEditor key={section.id} section={section} onChange={updateSection} onRemove={() => removeSection(section.id)} />}
    </div>
  );
}

function ExtraSectionEditor({ section, onChange, onRemove }: { section: ExtraSection; onChange: (section: ExtraSection) => void; onRemove: () => void }) {
  const fields = entryFields[section.kind];
  const [confirmRemove, setConfirmRemove] = useState(false);

  function updateItem(id: string, field: keyof Omit<SectionItem, "id">, value: string) {
    onChange({ ...section, items: section.items.map((item) => item.id === id ? { ...item, [field]: value } : item) });
  }

  return (
    <div className="editor-section section-detail">
      <div className="repeater-title">
        <h3>Edit {section.title || "section"}</h3>
        <button type="button" className="admin-button secondary compact" onClick={() => setConfirmRemove(true)}><Trash2 size={15} /> Remove section</button>
      </div>
      {confirmRemove && <div className="notice error">
        <p>Remove this section and its entries from your draft?</p>
        <div className="section-move">
          <button type="button" className="admin-button primary compact" onClick={onRemove}>Remove</button>
          <button type="button" className="admin-button secondary compact" onClick={() => setConfirmRemove(false)}>Cancel</button>
        </div>
      </div>}
      <label className="editor-field">Section and navigation label
        <input value={section.title} maxLength={80} onChange={(event) => onChange({ ...section, title: event.target.value })} />
      </label>
      {section.items.length === 0 && <p>Add a {fields.entry} below. The section becomes eligible to publish when its first entry is complete.</p>}
      {section.items.map((item, index) => (
        <div className="repeat-card" key={item.id}>
          <div className="repeater-title">
            <h3>{item.title || `New ${fields.entry}`}</h3>
            <button type="button" className="admin-button secondary compact" aria-label={`Remove ${fields.entry} ${index + 1}`}
              onClick={() => onChange({ ...section, items: section.items.filter(({ id }) => id !== item.id) })}><Trash2 size={15} /></button>
          </div>
          {!isCompleteItem(section, item) && <small>Incomplete · hidden on the public page</small>}
          <div className="field-grid two">
            <label className="editor-field">{fields.title}<input maxLength={180} value={item.title} onChange={(event) => updateItem(item.id, "title", event.target.value)} /></label>
            <label className="editor-field">{fields.detail}<input maxLength={180} value={item.detail} onChange={(event) => updateItem(item.id, "detail", event.target.value)} /></label>
          </div>
          <label className="editor-field">{fields.body}<textarea maxLength={24000} value={item.body} onChange={(event) => updateItem(item.id, "body", event.target.value)} /></label>
          <label className="editor-field">{fields.url}<input type="url" placeholder="https://" maxLength={2048} value={item.url} onChange={(event) => updateItem(item.id, "url", event.target.value)} /></label>
          <MediaUploader label={section.kind === "certificates" ? "Certificate image" : "Image"} value={item.imageUrl} onChange={(url) => updateItem(item.id, "imageUrl", url)} />
        </div>
      ))}
      <button type="button" className="admin-button secondary" disabled={section.items.length >= 100}
        onClick={() => onChange({ ...section, items: [...section.items, { id: crypto.randomUUID(), title: "", detail: "", body: "", url: "", imageUrl: "" }] })}><Plus size={16} /> Add {fields.entry}</button>
    </div>
  );
}
