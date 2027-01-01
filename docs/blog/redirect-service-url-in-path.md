---
title: "Open Redirect Service With the URL in the Path"
titleTemplate: false
description: "Write a redirect address with the target in the path or in ?to=, see what nginx, Apache and Caddy do to it, and add the path form to your own server."
headline: "Putting the target URL in a redirect service's path"
date: "2026-11-28"
updated: "2027-01-01"
keyword: "free url redirect service target in path no query parameter"
faq: [{"q": "Does redirect.pizza accept the target URL in the path?", "a": "No. redirect.pizza sends domains that you own to a destination you set. Path forwarding adds the incoming path to that fixed destination, so a visitor cannot choose another site."}, {"q": "Does Suparedirect support the target URL in the path?", "a": "Not out of the box. It takes the target in the to query parameter. Self-hosters can add a small Express middleware that forwards path-style requests to the query form."}, {"q": "Why does a path-style redirect lose part of the URL?", "a": "Proxies may merge the double slash after https:, and the target's own query string is parsed as the service's query unless the code reads the raw request URL."}]
---

# Putting the target URL in a redirect service's path

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2027-01-01">1 January 2027</time></p>

<p class="lead">Redirect and dereferer services take the target in one of two places: a query parameter, as in /?to=https://example.org, or the path, as in /https://example.org. Suparedirect uses the query form. Write your address in both forms here, then see where the path form breaks and how to add it to your own server.</p>

<PathForms />

## The two forms

```text
Query form:  https://go.example/?to=https%3A%2F%2Fexample.org%2Fpage
Path form:   https://go.example/https://example.org/page
```

The path form is popular because you can build it by hand: type the service's address and a slash in front of any URL. The query form needs the target encoded to be safe.

## Where the path form breaks

- **Merged slashes.** nginx has `merge_slashes on` by default, which turns `//` into `/`, so `/https://example.org` can arrive as `/https:/example.org`. Some other proxies and frameworks do the same. The receiving code has to accept one or more slashes after the scheme.
- **The target's query string.** In `/https://example.org/search?q=a&lang=en`, everything after `?` is parsed as the redirect service's own query. Code must read the raw request URL, not a parsed path, or it loses `?q=a&lang=en`.
- **Fragments.** `#section` never reaches a server unless it is encoded as `%23`. It is not always lost, though. In our test, Chrome followed a 302 and put the `#section` of the first address on the new one. A page that redirects with a script, like Suparedirect's, does not do that.
- **Characters that need encoding.** Spaces and non-ASCII characters still have to be percent-encoded somewhere along the way.

The query form has its own trap: an unencoded `&` in the target splits it. `/?to=https://example.org/?a=1&b=2` arrives as `to=https://example.org/?a=1` plus a separate `b=2`. Encode the target with `encodeURIComponent` and both problems go away; the [link generator](/link-generator/) does that for you.

## What the server behind a proxy gets

We sent three forms of the same target through Apache 2.4.67 and Caddy 2.11.7, both set up as a plain reverse proxy, and printed what arrived behind them:

| Form | Apache | Caddy |
| --- | --- | --- |
| `/https://…/a?b=1` | `/https:/…/a?b=1` | Unchanged |
| `/https%3A%2F%2F…` | 404 | Unchanged |
| `/?to=https%3A%2F%2F…` | Unchanged | Unchanged |

Encoding the whole target in the path is not a way out: Apache refuses `%2F` in a path unless `AllowEncodedSlashes` is set. The query form was the only one that came through both.

## redirect.pizza and other domain redirect services

Searches for a path-style service often name redirect.pizza. It does a different job. It sends [whole hostnames that you own](https://redirect.pizza/support) to a destination you choose. Its [path forwarding](https://redirect.pizza/support/redirect-settings) adds the incoming path to that destination, so `old.example/pricing` lands on `new.example/pricing`. A visitor cannot pick another site.

That limit is useful. A service that sends anyone to any address is an [open redirect](/blog/open-redirect), and phishing links use them to borrow a trusted domain. If you run one, keep a list of allowed hosts or keep it off a domain that matters to you.

## What Suparedirect accepts today

[Suparedirect](/) has one redirect route, `GET /?to=<url>`, in `src/index.ts`. A target without `http://` or `https://` gets `https://` added. Anything else, including a path-style URL, is not a redirect: `/` without `to` answers `400 Missing params`, and other paths get Express's default 404. [Getting started](/guide/getting-started) has the full request format.

## Adding a path route when you self-host

If you run your own instance and want the path form, this middleware turns a path-style request into the query form. Add it to `src/index.ts` above the `app.get("/")` handler:

```ts
/** Accepts /https://target.example/page as well as /?to=. Proxies may merge "//", so any number of slashes is allowed. */
app.use((req, res, next) => {
  const m = req.originalUrl.slice(1).match(/^(https?):\/+(.+)$/i)
  if (!m) return next()
  res.redirect(302, `/?to=${encodeURIComponent(`${m[1]}://${m[2]}`)}`)
})
```

We ran it against Express 5.3.0, the version the app uses:

| Request | Result |
| --- | --- |
| `/https://example.com/a?b=1&c=2` | 302 to `/?to=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1%26c%3D2` |
| `/https:/example.com/x` (merged slashes) | 302 to `/?to=https%3A%2F%2Fexample.com%2Fx` |
| `/?to=https://example.com` | Unchanged, handled by the existing route |
| `/api/stats` | Unchanged |

It reads `req.originalUrl`, so the target keeps its own query string. The extra hop goes to your own server, and the final hop still runs through the `no-referrer` page, so the destination sees no referrer. As [how URL redirects work](/blog/how-url-redirects-work) shows, the first 302 alone would not hide anything; it only forwards to the page that does.

This is a change to the app, not a feature it ships with. Rebuild the image after editing (`docker build -t suparedirect .`), and see the [self-hosting notes](/guide/self-hosting) about running an open redirect on a public address.

## Free hosted services

Hosted dereferers with either URL form exist, and they see every link you send through them. [Dereferer services compared](/guide/dereferer-alternatives) lists what to check before you rely on one.

## FAQ

### Does redirect.pizza accept the target URL in the path?

No. redirect.pizza sends domains that you own to a destination you set. Path forwarding adds the incoming path to that fixed destination, so a visitor cannot choose another site.

### Does Suparedirect support the target URL in the path?

Not out of the box. It takes the target in the to query parameter. Self-hosters can add a small Express middleware that forwards path-style requests to the query form.

### Why does a path-style redirect lose part of the URL?

Proxies may merge the double slash after https:, and the target's own query string is parsed as the service's query unless the code reads the raw request URL.

## Related posts

- [Reading HTTP_REFERER in PHP and nginx](/blog/http-referer-php-nginx)
- [How URL redirects work: 301, 302, meta refresh and JavaScript](/blog/how-url-redirects-work)
- [How to hide the referrer URL when linking out](/blog/hide-referrer-url)
- [Open redirects: why they are risky and how to lock one down](/blog/open-redirect)
- [All posts](/blog/)
