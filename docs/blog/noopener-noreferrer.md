---
title: "noopener noreferrer: Test What Each rel Value Does"
titleTemplate: false
description: "Click six links and see what the new tab gets: window.opener, the referrer or neither. When noopener noreferrer is still needed, and when noreferrer costs you."
headline: "rel=\"noopener noreferrer\": what each part does"
date: "2026-11-28"
updated: "2026-12-31"
keyword: "noopener noreferrer"
faq: [{"q": "Is rel=\"noopener noreferrer\" still needed?", "a": "For security, no: current browsers treat every target=\"_blank\" link as if it had noopener. Add noreferrer only when you want to hide the page your visitor came from."}, {"q": "What is the difference between noopener and noreferrer?", "a": "noopener stops the new tab from reaching your page through window.opener. noreferrer does the same and also leaves out the Referer header, so the destination does not learn where the visitor came from."}, {"q": "Does noopener noreferrer affect SEO?", "a": "No. Both values are instructions for the browser. The values for search engines are nofollow, sponsored and ugc."}, {"q": "Does noreferrer break affiliate links?", "a": "It can. A program that recognises you by the referrer no longer sees it. Programs that use an ID in the link itself are not affected."}]
---

# rel="noopener noreferrer": what each part does

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time> · Updated <time datetime="2026-12-31">31 December 2026</time></p>

<p class="lead">noopener stops a new tab from reaching back to your page through window.opener. noreferrer does that too, and also hides which page the visitor came from. Current browsers already apply noopener to every target="_blank" link, so for security you no longer need either. Add noreferrer only if you want to hide the referrer.</p>

## Try it in your browser

Each link opens a small test page on this site. The page reports what it received, and the result appears here.

<OpenerTest />

These are the results from Chrome 159, for links to another site:

| Link | opener | referrer |
| --- | --- | --- |
| `_blank` alone | null | origin |
| `noopener` | null | origin |
| `noreferrer` | null | empty |
| `noopener noreferrer` | null | empty |
| `opener` | reachable | origin |
| `window.open` | reachable | origin |

"Origin" means `https://example.com/` without the path, which is what the default [strict-origin-when-cross-origin](/blog/strict-origin-when-cross-origin) policy sends to other sites. In the test above both pages are on the same site, so the full address is sent.

The last row is the one to remember: a link is safe by default, `window.open` is not.

## noopener

When a link opens a new tab, the new page used to get a reference to your page in `window.opener`. A hostile page could use it to send your tab to another address, for example a lookalike login page, while the visitor was looking at the new tab. `rel="noopener"` removes that reference: in the new page, `window.opener` is `null`. [MDN's noopener page](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener) describes it.

`noopener` alone does **not** remove the referrer. The destination still gets the `Referer` header under the page's referrer policy.

## target="_blank" already implies noopener

The HTML standard changed so that `target="_blank"` on `<a>`, `<area>` and `<form>` behaves as if `rel="noopener"` were set. MDN notes it, and current versions of Chrome, Firefox and Safari follow it. Writing `rel="noopener"` is still harmless and protects visitors on old browsers, so many linters and CMS templates keep adding it.

If you do want the new tab to have `window.opener`, for example for a popup-based login flow, you now have to ask for it with `rel="opener"`.

## noreferrer

`rel="noreferrer"` tells the browser to follow the link without a `Referer` header. On the destination, `document.referrer` is an empty string. It also implies `noopener`, so `rel="noreferrer"` alone gives you both effects and `rel="noopener noreferrer"` is a belt-and-braces spelling of the same thing.

Note the spelling: the link type is `noreferrer`, one word, while the policy value is `no-referrer` with a dash.

## Which one to use

| You want | Use |
| --- | --- |
| Open in a new tab, keep the referrer | `target="_blank"` (add `rel="noopener"` if you support old browsers) |
| Open in a new tab, no referrer | `target="_blank" rel="noreferrer"` |
| Same tab, no referrer | `rel="noreferrer"` |
| No referrer on every link of the page | A `Referrer-Policy: no-referrer` header instead of editing each link |

## Is noreferrer bad for anyone?

It is bad for the site you link to if it wants to know where its visitors come from. With `noreferrer`, your visits show up in its analytics as direct traffic. Affiliate and partner programs that check the referrer can stop crediting you. That is why many sites leave the referrer on for partners and use the default `strict-origin-when-cross-origin`, which only shares your origin anyway.

It does not affect search engines. `rel="nofollow"`, `rel="sponsored"` and `rel="ugc"` are hints for crawlers; `noreferrer` changes only the request the browser sends.

## In JavaScript

`window.open` takes the same two features as a comma-separated string:

```js
window.open('https://example.org/', '_blank', 'noopener,noreferrer')
```

With `noopener`, `window.open` returns `null` because your script gets no handle to the new window. Without it, the new page can reach yours, so add it whenever the address is not your own.

## When you cannot add rel at all

Forum posts, chat messages and hosted CMS pages often write the `<a>` tag for you. There, a dereferer link such as one from [Suparedirect](/) gives the same result from inside the URL. [Do you need a dereferer?](/guide/noreferrer-referrer-policy) helps you decide.

## In React, WordPress and linters

- **React:** the ESLint rule [`react/jsx-no-target-blank`](https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/jsx-no-target-blank.md) asks for `rel="noreferrer"` on external links that open a new tab. It accepts `noopener` alone when you set its `allowReferrer` option.
- **WordPress:** for years the block editor wrote `rel="noreferrer noopener"` on links that open in a new tab. The [current code for buttons](https://github.com/WordPress/gutenberg/blob/trunk/packages/block-library/src/button/constants.ts) adds only `noopener`. Older posts keep the old value, so look there first if a partner says your visitors arrive without a referrer.

## FAQ

### Is rel="noopener noreferrer" still needed?

For security, no: current browsers treat every target="_blank" link as if it had noopener. Add noreferrer only when you want to hide the page your visitor came from.

### What is the difference between noopener and noreferrer?

noopener stops the new tab from reaching your page through window.opener. noreferrer does the same and also leaves out the Referer header, so the destination does not learn where the visitor came from.

### Does noopener noreferrer affect SEO?

No. Both values are instructions for the browser. The values for search engines are nofollow, sponsored and ugc.

### Does noreferrer break affiliate links?

It can. A program that recognises you by the referrer no longer sees it. Programs that use an ID in the link itself are not affected.

## Related posts

- [strict-origin-when-cross-origin, explained](/blog/strict-origin-when-cross-origin)
- [Referrer-Policy header: best practices and every value](/blog/referrer-policy-best-practices)
- [How to hide the referrer URL when linking out](/blog/hide-referrer-url)
- [Do nofollow links help your SEO?](/blog/rel-nofollow)
- [All posts](/blog/)
