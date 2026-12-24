"use client";

import { useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

export function MediaUploader({ value, onChange, label = "Image" }: { value: string; onChange: (url: string) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) { setError("Choose an image file."); return; }
    if (file.size > 8 * 1024 * 1024) { setError("Images must be smaller than 8 MB."); return; }
    setUploading(true); setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Your session expired."); setUploading(false); return; }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("portfolio-media").upload(path, file, { cacheControl: "3600", upsert: false });
    if (uploadError) { setError(uploadError.message); setUploading(false); return; }
    const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
    onChange(data.publicUrl); setUploading(false);
  }

  return <div className="media-field"><span className="field-label">{label}</span><div className="media-preview">{value ? <Image src={value} alt="Current uploaded asset" fill sizes="(max-width: 640px) 100vw, 800px" unoptimized /> : <div>No image selected</div>}</div><div className="media-actions"><input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} /><button type="button" className="admin-button secondary" onClick={() => inputRef.current?.click()} disabled={uploading}><ImageUp size={16} /> {uploading ? "Uploading…" : "Upload image"}</button>{value && <button type="button" className="text-button" onClick={() => onChange("")}>Remove</button>}</div>{error && <p className="field-error">{error}</p>}</div>;
}
