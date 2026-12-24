export type Block = { type: "paragraph" | "heading" | "list" | "tip" | "image" | "video"; text: string };
export function validBlocks(value: unknown): value is Block[] {
  return Array.isArray(value) && value.length <= 100 && value.every(b => b && typeof b === "object" && ["paragraph","heading","list","tip","image","video"].includes(b.type) && typeof b.text === "string" && b.text.length <= 10000 && (b.type !== "image" || /^\/carnet\/[a-f0-9-]{36}\.webp$/.test(b.text)) && (b.type !== "video" || videoId(b.text) !== null));
}
export function videoId(value: string): string | null {
  try { const u = new URL(value); const host = u.hostname.toLowerCase(); let id = "";
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) id = u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : u.searchParams.get("v") || "";
    return /^[A-Za-z0-9_-]{11}$/.test(id) && u.protocol === "https:" ? id : null;
  } catch { return null; }
}
export function validArticle(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const d = raw as Record<string, unknown>;
  const title = typeof d.title === "string" ? d.title.trim() : "";
  const slug = typeof d.slug === "string" ? d.slug.trim().toLowerCase() : "";
  const excerpt = typeof d.excerpt === "string" ? d.excerpt.trim() : "";
  const category = typeof d.category === "string" ? d.category.trim() : "";
  const coverImage = typeof d.coverImage === "string" ? d.coverImage : "";
  if (!title || title.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 180 || excerpt.length > 600 || category.length > 100 || (coverImage && !/^\/carnet\/[a-f0-9-]{36}\.webp$/.test(coverImage)) || !validBlocks(d.content)) return null;
  return { title, slug, excerpt: excerpt || null, category: category || null, coverImage: coverImage || null, content: d.content, isPublished: d.isPublished === true };
}
