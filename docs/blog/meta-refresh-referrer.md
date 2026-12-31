---
title: "Will a Double Meta Refresh Pass Referrers? Test It"
titleTemplate: false
description: "A double meta refresh does not blank the referrer: the destination gets the last refresh page. Run it in your browser and see the HTML that sends none."
headline: "Does a double meta refresh pass the referrer?"
date: "2026-11-28"
updated: "2026-12-31"
keyword: "will a double meta refresh pass referrers"
faq: [{"q": "Will a double meta refresh pass referrers?", "a": "Yes. The destination receives the last refresh page as the referrer, in Chrome 159 and in the WebKit engine of macOS 26.7. The page the visitor started on is no longer in it."}, {"q": "Is a double meta refresh better than a single one?", "a": "Not for hiding the source. One refresh on another domain already replaces the source page with the refresh page. The second only adds a page load."}, {"q": "How do I send no referrer at all?", "a": "Put a no-referrer policy on the page that navigates: a Referrer-Policy: no-referrer header or a meta referrer tag. With that, the destination received no Referer header in both browsers."}, {"q": "Is a meta refresh bad for SEO?", "a": "Google follows it: a 0-second meta refresh counts as a permanent redirect and a delayed one as temporary. Google recommends a server-side redirect where you can use one."}]
---

# Does a double meta refresh pass the referrer?

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-31">Updated 31 December 2026</time></p>

<p class="lead">Yes. The destination still receives a referrer, but it is the last refresh page and not the page the visitor started on. Many guides say a double meta refresh leaves the referrer blank. In Chrome 159 and in Safari's engine it did not. Check your own browser here.</p>

<RefreshTest />

All pages of this test are on one site, so you see full addresses. Towards another site, browsers cut the referrer down to the domain unless a page sets another [referrer policy](/blog/referrer-policy-best-practices).

## What each page received

For a test across sites, a local server answered on three different hosts: one for the source page, one for the refresh pages and one for the destination. A script clicked the link, and the server logged the `Referer` header of every request. Chrome 159 and WebKit on macOS 26.7 gave the same result:

- **Single refresh:** the refresh page received the source site. The destination received the refresh site.
- **Double refresh:** the first refresh page received the source site, the second received the first, and the destination received the refresh site.
- **Single refresh with `no-referrer`:** the refresh page received the source site. The destination received no `Referer` header.

Firefox was not tested. MDN says a [Refresh](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Refresh) sends a `Referer` if the referrer policy allows it. The test above shows what your version does.

## Why the second refresh adds nothing

One refresh on another domain already replaces the source page with the refresh page. A second one makes the visitor wait for one more page and changes nothing in what the destination sees.

The first refresh page sees everything. Whoever runs it receives the original referrer, with the full address if the source page's policy is `unsafe-url`. And a refresh page on your own domain still tells the destination your domain.

The advice comes from a time when browsers differed. A [Stack Overflow answer from 2010](https://stackoverflow.com/questions/2985579/does-http-equiv-refresh-keep-referrer-info-and-metadata) found that Chrome sent a referrer after a refresh while Firefox and Internet Explorer did not.

## The HTML that sends no referrer

The policy of the page that starts the navigation decides. Add one tag to the refresh page:

```html
<!doctype html>
<meta charset="utf-8">
<meta name="referrer" content="no-referrer">
<meta http-equiv="refresh" content="0; url=https://destination.example/">
<title>Redirecting</title>
<a href="https://destination.example/">Continue</a>
```

A `Referrer-Policy: no-referrer` response header on that page does the same, and so does `rel="noreferrer"` on a link you control.

## How Suparedirect does it

[Suparedirect](/) is one hop that applies this rule. `GET /?to=<url>` answers with a page sent with `Referrer-Policy: no-referrer` and a `<meta name="referrer" content="no-referrer">` tag, and a script on that page sets `window.location` to the target. In the same test setup, a link through a local Suparedirect instance reached the destination with no `Referer`.

The first-hop rule still applies to it: the Suparedirect server receives the original Referer, like any server you link to. That is why it is meant to be self-hosted; the [self-hosting notes](/guide/self-hosting) cover what it stores. It keeps the last 500 redirect targets in memory and serves them on `/api/stats`.

## Meta refresh as a redirect

Apart from referrers, a meta refresh needs the HTML to load before it moves on. [Google's redirect documentation](https://developers.google.com/search/docs/crawling-indexing/301-redirects) reads a 0-second meta refresh as a permanent redirect and one with a delay as temporary, and ranks both below a server-side redirect. [How URL redirects work](/blog/how-url-redirects-work) compares it with 301, 302 and JavaScript redirects.

## FAQ

### Will a double meta refresh pass referrers?

Yes. The destination receives the last refresh page as the referrer, in Chrome 159 and in the WebKit engine of macOS 26.7. The page the visitor started on is no longer in it.

### Is a double meta refresh better than a single one?

Not for hiding the source. One refresh on another domain already replaces the source page with the refresh page. The second only adds a page load.

### How do I send no referrer at all?

Put a no-referrer policy on the page that navigates: a Referrer-Policy: no-referrer header or a meta referrer tag. With that, the destination received no Referer header in both browsers.

### Is a meta refresh bad for SEO?

Google follows it: a 0-second meta refresh counts as a permanent redirect and a delayed one as temporary. Google recommends a server-side redirect where you can use one.

## Related posts

- [How URL redirects work: 301, 302, meta refresh and JavaScript](/blog/how-url-redirects-work)
- [Hiding the referrer URL on outgoing links](/blog/hide-referrer-url)
- [What strict-origin-when-cross-origin sends, and when](/blog/strict-origin-when-cross-origin)
- [Inside an anonymous redirect, step by step](/guide/how-it-works)
- [All posts](/blog/)
