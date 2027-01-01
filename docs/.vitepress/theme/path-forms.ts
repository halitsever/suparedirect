export interface Forms { query: string; path: string; notes: string[] }

const web = (text: string): URL | null => {
  const raw = text.trim()
  if (!raw) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url : null
  } catch {
    return null
  }
}

/** Writes both forms of a redirect address and says what the path form can lose. */
export function build(service: string, target: string): Forms | null {
  const base = web(service)
  const to = web(target)
  if (!base || !to) return null
  const root = base.origin + base.pathname.replace(/\/+$/, '') + '/'
  const notes = ['Some servers turn // into /. The code has to accept one slash after https: too.']
  if (to.search) notes.push(`Code that reads only the path loses ${to.search}. It has to read the whole request address.`)
  if (to.hash) notes.push(`The server never sees ${to.hash}. After a 301 or 302 the browser adds it again, but a page that redirects with a script loses it.`)
  return { query: `${root}?to=${encodeURIComponent(to.href)}`, path: root + to.href, notes }
}

const PARAMS = ['to', 'url', 'u', 'q', 'target', 'dest', 'destination', 'redirect', 'redirect_uri', 'next', 'goto', 'link']

/** Finds the address inside a redirect link, without opening it. */
export function find(link: string): { target: string; from: string } | null {
  const url = web(link)
  if (!url) return null
  for (const name of PARAMS) {
    const value = url.searchParams.get(name)
    if (value && /^https?:\/\//i.test(value) && web(value)) return { target: value, from: `the ${name} parameter` }
  }
  const rest = (url.pathname + url.search + url.hash).slice(1)
  let text = rest
  try {
    if (/https?%3a/i.test(url.pathname)) text = decodeURIComponent(rest)
  } catch {
    // A broken % code: read the text as it is.
  }
  const inPath = text.match(/(?:^|[/?])(https?):\/+(.+)$/i)
  const target = inPath && `${inPath[1]}://${inPath[2]}`
  return target && web(target) ? { target, from: 'the path' } : null
}
