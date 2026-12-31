---
title: "Do Nofollow Links Help SEO? Check a Page's Links"
titleTemplate: false
description: "Google treats nofollow as a hint and generally does not count the link, but readers still come through it. Paste a page to see which links are nofollow."
headline: "Do nofollow links help your SEO?"
date: "2026-11-28"
updated: "2026-12-31"
keyword: "do nofollow links help seo"
faq: [{"q": "Do nofollow links help SEO?", "a": "Not reliably in rankings. Google treats nofollow as a hint and says it generally does not consider such links for ranking. They can still bring readers, and some of those readers may link to you normally."}, {"q": "Are nofollow links bad for SEO?", "a": "No. A nofollow link to your site is at worst not counted. Google recommends sponsored or nofollow for paid links, so there it protects both sites."}, {"q": "What is a dofollow link?", "a": "A normal link without nofollow, sponsored or ugc. There is no dofollow value in HTML, so writing rel=\"dofollow\" changes nothing."}, {"q": "Does nofollow stop Google from indexing a page?", "a": "No. Google can find the page through other links or a sitemap. To keep a page out of the index, allow crawling and use noindex on the page itself."}, {"q": "Does nofollow hide the referrer?", "a": "No. Browsers ignore nofollow, so the destination still gets the Referer header. Use noreferrer or a Referrer-Policy for that."}]
---

# Do nofollow links help your SEO?

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-12-31">Updated 31 December 2026</time></p>

<p class="lead">Not much in rankings, as far as Google says. It treats <code>nofollow</code> as a hint and generally does not count the link. A nofollow link on a page people read still brings visitors. To see which links on a page are nofollow, paste its HTML here.</p>

<LinkCheck />

Links that a script adds later are not in the page source, so they are missing here too.

## What Google says about nofollow

Until 2019, Google did not count nofollow links at all. Then it [changed the rule](https://developers.google.com/search/blog/2019/09/evolving-nofollow-new-ways-to-identify): `nofollow`, `sponsored` and `ugc` are now hints that help it decide which links to use. For crawling and indexing, that has applied since 1 March 2020.

The same post says that in most cases nothing changes, and that such links are generally still not considered for ranking. So nobody outside Google can tell you that one nofollow link did or did not count.

## Is a nofollow link worth having?

Ask if you would want the link if Google did not exist.

- **Yes:** a news article, a forum thread or a video description that people in your field read. They click, and some of them have sites of their own.
- **No:** lists of profile pages, empty directories and comment spam. No reader comes from there.

Do not pay for a link and ask for it to be normal. Google wants [paid links](https://developers.google.com/search/docs/essentials/spam-policies#link-spam) marked as `sponsored` or `nofollow`.

## Which value to use on your own links

[Google Search Central's page on qualifying outbound links](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links) defines three values:

| Value | Use it for |
| --- | --- |
| `rel="sponsored"` | ads and paid placements |
| `rel="ugc"` | links in user-generated content, such as comments and forum posts |
| `rel="nofollow"` | other links you would rather Google not associate your site with, or crawl from your site |

For paid links, Google notes that `nofollow` was the earlier recommendation and is still acceptable, though `sponsored` is preferred. For links inside your own site, the same page points to a robots.txt `disallow` rule rather than `nofollow`.

```html
<a href="https://shop.example/" rel="sponsored">Partner shop</a>
<a href="https://forum-user.example/" rel="ugc nofollow">their site</a>
<a href="https://unknown.example/" rel="nofollow">a site I do not vouch for</a>
```

Normal links that you are happy to stand behind need no `rel` at all.

## nofollow in robots meta tags

A page can also say nofollow for all of its links at once:

```html
<meta name="robots" content="nofollow">
```

`noindex, nofollow` adds that the page should stay out of search results. The two do different jobs: `noindex` is about this page, `nofollow` is about the links on it.

## Browser values are a different job

| Value | Read by | Effect |
| --- | --- | --- |
| `nofollow`, `sponsored`, `ugc` | search engines | how the link is treated for crawling and ranking |
| `noreferrer` | the browser | no `Referer` header is sent, and it implies `noopener` |
| `noopener` | the browser | the new tab gets no `window.opener` reference |

So `rel="nofollow"` on a link to a partner does not hide your page from that partner: the browser still sends `Referer` according to your page's referrer policy, by default your origin for cross-origin links. And `rel="noreferrer"` does nothing for search engines. When you want both, list both:

```html
<a href="https://example.org/" rel="nofollow noreferrer">Example</a>
```

[rel="noopener noreferrer"](/blog/noopener-noreferrer) covers the browser values in detail.

## Links that go through a redirect

A link to a redirect service such as [Suparedirect](/) points at the redirect host, not the final site, so search engines see a link to your redirect URL. Suparedirect's redirect page is a small HTML page with a script, it sets no robots meta tag, and it is meant for people rather than crawlers. If you route outbound links through one, put the `rel` value you want on the link itself, and keep in mind that a self-hosted instance shows up in your logs and stats for every crawler that follows it.

## FAQ

### Do nofollow links help SEO?

Not reliably in rankings. Google treats nofollow as a hint and says it generally does not consider such links for ranking. They can still bring readers, and some of those readers may link to you normally.

### Are nofollow links bad for SEO?

No. A nofollow link to your site is at worst not counted. Google recommends sponsored or nofollow for paid links, so there it protects both sites.

### What is a dofollow link?

A normal link without nofollow, sponsored or ugc. There is no dofollow value in HTML, so writing rel="dofollow" changes nothing.

### Does nofollow stop Google from indexing a page?

No. Google can find the page through other links or a sitemap. To keep a page out of the index, allow crawling and use noindex on the page itself.

### Does nofollow hide the referrer?

No. Browsers ignore nofollow, so the destination still gets the Referer header. Use noreferrer or a Referrer-Policy for that.

## Related posts

- [rel=noopener noreferrer: what each part does](/blog/noopener-noreferrer)
- [Hiding the referrer URL on outgoing links](/blog/hide-referrer-url)
- [noreferrer, Referrer-Policy or a dereferer?](/guide/noreferrer-referrer-policy)
- [All posts](/blog/)
