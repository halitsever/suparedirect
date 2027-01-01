export type When = 'now' | 'delay' | 'click'
export interface Options { to: string; when: When; seconds: number; back: boolean; keep: boolean }

/** A full web address or a path on the same site. Scripts and other schemes are refused. */
export function target(text: string): string | null {
  const raw = text.trim()
  if (!raw || /[\s<>"]/.test(raw)) return null
  if (/^(\/(?!\/)|\.{0,2}\/|[?#])/.test(raw)) return raw
  const full = /^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : raw.includes('.') && !/\.html?$/i.test(raw.split(/[?#]/)[0]) ? `https://${raw}` : raw
  if (!/^[a-z][a-z\d+.-]*:/i.test(full)) return raw
  try {
    const url = new URL(full)
    return /^https?:$/.test(url.protocol) ? full : null
  } catch {
    return null
  }
}

const attribute = (text: string) => text.replace(/&/g, '&amp;')

export function script({ to, when, seconds, back, keep }: Options): string {
  const url = JSON.stringify(to)
  const go = back ? 'location.href = url' : 'location.replace(url)'
  const body = keep
    ? [`const url = new URL(${url}, location.href)`, 'for (const [name, value] of new URLSearchParams(location.search)) url.searchParams.append(name, value)', 'if (!url.hash) url.hash = location.hash']
    : [`const url = ${url}`]
  const lines = (pad: string, rows: string[]) => rows.map((row) => pad + row).join('\n')
  if (when === 'click')
    return `<button type="button" id="go">Continue</button>
<script>
  document.getElementById('go').addEventListener('click', () => {
${lines('    ', [...body, go])}
  })
</script>
`
  const wait = when === 'delay' ? seconds : 0
  return `<script>
${lines('  ', [...body, wait ? `setTimeout(() => { ${go} }, ${wait * 1000})` : go])}
</script>
<noscript><meta http-equiv="refresh" content="${wait}; url=${attribute(to)}"></noscript>
<p><a href="${attribute(to)}">Continue to the new page</a></p>
`
}

export function effect({ when, back }: Options): string {
  if (when === 'click') return back ? 'Back returns to this page, as with a normal link.' : 'Back skips this page and goes to the one before it.'
  if (!back) return 'Back skips this page and goes to the one before it.'
  return when === 'now'
    ? 'The script runs while the page loads, so browsers replace the entry anyway. Back still skips this page.'
    : 'This page stays in the history. Back can land on it, and it redirects again.'
}
