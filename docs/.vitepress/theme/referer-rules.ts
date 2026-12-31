import { webAddress } from './referrer-policy'

export const SERVERS = ['nginx', 'Apache', 'Caddy', 'PHP', 'Node.js'] as const
export type Server = (typeof SERVERS)[number]

const FILES = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'mp4']

/** The host names in a comma or space separated list, or null when one of them is not a host name. */
export function hosts(input: string): string[] | null {
  const names = input.split(/[\s,]+/).filter(Boolean).map((part) => webAddress(part)?.hostname.replace(/\.$/, ''))
  if (!names.length || names.some((name) => !name || !/^[a-z\d-]+(\.[a-z\d-]+)+$/.test(name))) return null
  const list = [...new Set(names as string[])]
  // example.com already covers www.example.com
  return list.filter((name) => !list.some((other) => name.endsWith(`.${other}`)))
}

/** A rule that answers 403 when the Referer names a site outside the list. */
export function rule(server: Server, names: string[], allowEmpty: boolean): string {
  const either = names.map((name) => name.replace(/\./g, '\\.')).join('|')
  const pattern = `^https?://([a-z0-9-]+\\.)*(${either})(:[0-9]+)?(/|$)`
  switch (server) {
    case 'nginx':
      return `location ~* \\.(${FILES.join('|')})$ {
    valid_referers ${allowEmpty ? 'none blocked ' : ''}${names.map((name) => `${name} *.${name}`).join(' ')};
    if ($invalid_referer) {
        return 403;
    }
}`
    case 'Apache':
      return `RewriteEngine On
${allowEmpty ? 'RewriteCond %{HTTP_REFERER} !^$\n' : ''}RewriteCond %{HTTP_REFERER} !${pattern} [NC]
RewriteRule \\.(${FILES.join('|')})$ - [F,NC]`
    case 'Caddy':
      return `@othersites {
    path ${FILES.map((file) => `*.${file}`).join(' ')}
${allowEmpty ? '    header Referer *\n' : ''}    not header_regexp Referer (?i)${pattern}
}
respond @othersites 403`
    case 'PHP':
      return `<?php
$allowed = [${names.map((name) => `'${name}'`).join(', ')}];
$referer = $_SERVER['HTTP_REFERER'] ?? '';
$host = strtolower((string) parse_url($referer, PHP_URL_HOST));

$ok = ${allowEmpty ? "$referer === ''" : 'false'};
foreach ($allowed as $name) {
    $ok = $ok || $host === $name || str_ends_with($host, '.' . $name);
}
if (!$ok) {
    http_response_code(403);
    exit('Forbidden');
}`
    default:
      return `const allowed = [${names.map((name) => `"${name}"`).join(', ')}];

function refererAllowed(req) {
  const referer = req.headers.referer ?? "";
  if (referer === "") return ${allowEmpty};
  const host = URL.canParse(referer) ? new URL(referer).hostname : "";
  return allowed.some((name) => host === name || host.endsWith("." + name));
}

// First lines of the request handler:
if (!refererAllowed(req)) {
  res.statusCode = 403;
  return res.end("Forbidden");
}`
  }
}

export const NOTES: Record<Server, string> = {
  nginx: 'Goes inside the server block. Check with nginx -t, then reload.',
  Apache: 'Goes in .htaccess or a <Directory> block and needs mod_rewrite.',
  Caddy: 'Goes inside the site block of the Caddyfile, then caddy reload.',
  PHP: 'Goes at the top of a script, PHP 8 or later. Image files that the web server sends itself never reach PHP.',
  'Node.js': 'Works in an http server and inside an Express middleware, Node.js 20 or later.',
}
