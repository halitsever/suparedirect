export const POLICIES = ['strict-origin-when-cross-origin', 'no-referrer', 'same-origin', 'strict-origin', 'origin', 'origin-when-cross-origin', 'no-referrer-when-downgrade', 'unsafe-url'] as const
export type Policy = (typeof POLICIES)[number]

/** Longer addresses are cut to the origin, as the Referrer Policy standard says. */
const LIMIT = 4096

/** A web address, with https:// added when it is missing; null when it is not one. */
export function webAddress(input: string): URL | null {
  const text = input.trim()
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`)
    return /^https?:$/.test(url.protocol) ? url : null
  } catch {
    return null
  }
}

/** The Referer a browser sends for a request from one page to another, or null for none. */
export function referer(from: URL, to: URL, policy: Policy): string | null {
  const origin = `${from.origin}/`
  const whole = from.origin + from.pathname + from.search
  const full = whole.length > LIMIT ? origin : whole
  const same = from.origin === to.origin
  // Chrome counts http://localhost as a downgrade too, although the standard calls it trustworthy
  const downgrade = from.protocol === 'https:' && to.protocol === 'http:'
  switch (policy) {
    case 'no-referrer': return null
    case 'same-origin': return same ? full : null
    case 'origin': return origin
    case 'unsafe-url': return full
    case 'origin-when-cross-origin': return same ? full : origin
    case 'strict-origin': return downgrade ? null : origin
    case 'no-referrer-when-downgrade': return downgrade ? null : full
    default: return same ? full : downgrade ? null : origin
  }
}
