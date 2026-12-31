/** Reads the links out of pasted HTML. The document made by DOMParser runs no scripts and loads nothing. */
export type Kind = 'normal' | 'sponsored' | 'ugc' | 'nofollow'
export type Link = { href: string; text: string; own: boolean; kind: Kind; rel: string[]; notes: string[] }
export type Report = { links: Link[]; skipped: number; host: string; pageNofollow: boolean }

const KNOWN = new Set(['nofollow', 'sponsored', 'ugc', 'noopener', 'noreferrer', 'opener', 'external', 'author', 'me', 'license', 'next', 'prev', 'help', 'search', 'tag', 'bookmark', 'privacy-policy', 'terms-of-service', 'alternate', 'home', 'category', 'canonical'])

function address(value: string | null | undefined, base?: string) {
  if (!value) return null
  try {
    const url = new URL(value.trim(), base)
    return /^https?:$/.test(url.protocol) ? url : null
  } catch { return null }
}
const bare = (host: string) => host.replace(/^www\./, '')

export function readLinks(html: string, page = ''): Report {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const typed = page.trim() && !/^https?:/i.test(page.trim()) ? `https://${page.trim()}` : page
  const self = address(typed)
    ?? address(doc.querySelector('link[rel~="canonical"]')?.getAttribute('href'))
    ?? address(doc.querySelector('meta[property="og:url"]')?.getAttribute('content'))
  // Without a known page, relative links still count as the site's own.
  const base = self?.href ?? 'https://your-site.invalid/'
  const own = bare(new URL(base).host)
  const robots = [...doc.querySelectorAll('meta[name]')].filter((meta) => /^(robots|googlebot)$/i.test(meta.getAttribute('name')!))
  const pageNofollow = robots.some((meta) => /\b(nofollow|none)\b/i.test(meta.getAttribute('content') ?? ''))
  const links: Link[] = []
  let skipped = 0
  for (const a of doc.querySelectorAll('a')) {
    const raw = a.getAttribute('href')
    const url = raw?.trim().startsWith('#') ? null : address(raw, base)
    if (!url) { skipped++; continue }
    const value = a.getAttribute('rel') ?? ''
    // Google accepts commas between values, browsers only spaces.
    const rel = value.toLowerCase().split(/[\s,]+/).filter(Boolean)
    const kind: Kind = rel.includes('sponsored') ? 'sponsored' : rel.includes('ugc') ? 'ugc' : rel.includes('nofollow') ? 'nofollow' : 'normal'
    const isOwn = bare(url.host) === own
    const notes: string[] = []
    if (isOwn && kind !== 'normal') notes.push('This link goes to your own site. Google suggests a robots.txt rule instead, if you do not want a page crawled.')
    if (rel.includes('dofollow') || rel.includes('follow')) notes.push('“dofollow” is not a real value. A link without nofollow is a normal link already.')
    if (value.includes(',') && rel.some((name) => name === 'noopener' || name === 'noreferrer')) notes.push('Browsers do not split rel at commas, so noopener and noreferrer may not work here. Use spaces.')
    const unknown = rel.filter((name) => !KNOWN.has(name) && !/^(do)?follow$/.test(name))
    if (unknown.length) notes.push(`Not a value Google lists: ${unknown.join(', ')}.`)
    const image = a.querySelector('img')
    const text = a.textContent!.replace(/\s+/g, ' ').trim() || a.getAttribute('aria-label') || (image ? `Image: ${image.getAttribute('alt') || 'no alt text'}` : 'No text')
    links.push({ href: self || !isOwn ? url.href : url.href.replace('https://your-site.invalid', ''), text, own: isOwn, kind, rel, notes })
  }
  return { links, skipped, host: self ? own : '', pageNofollow }
}
