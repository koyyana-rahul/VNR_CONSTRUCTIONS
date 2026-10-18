import { useEffect } from 'react';
import { company, organizationSchema } from '../../config/company.js';
import { PAGE_SEO, site, ROUTES } from '../../config/site.js';

/**
 * Per-route document metadata.
 *
 * Implemented as a small imperative effect rather than react-helmet to avoid
 * pulling another dependency into the bundle for ~30 lines of DOM work.
 *
 * Only verified facts reach the metadata. phone/email/address stay out of
 * JSON-LD until confirmed in config/company.js — see organizationSchema().
 */
export function Seo({
  path = '/',
  noIndex = false,
  structuredData = null,
  title: titleOverride,
  description: descriptionOverride,
}) {
  useEffect(() => {
    const meta = PAGE_SEO[path];
    const title = titleOverride ?? meta?.title ?? `${company.name} — ${company.tagline}`;
    const description = descriptionOverride ?? meta?.description ?? '';
    const canonical = `${site.url}${meta?.path ?? path}`;
    const ogImage = `${site.url}${company.seo.defaultOgImage}`;

    document.title = title;

    setMeta('name', 'description', description);
    setLink('canonical', canonical);

    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:image', ogImage);
    setMeta('property', 'og:site_name', company.name);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', ogImage);

    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Hero photograph preload — HOME ROUTE ONLY.
    //
    // Hero.png is a 2.0 MB bitmap and is the LCP element on the homepage, so it
    // deserves a preload there. No other route renders it, and a static tag in
    // index.html spent every inner page's preload slot on 2 MB it never showed,
    // stealing bandwidth from the route's own JS chunk and CSS.
    setHeroPreload(path === ROUTES.home);

    // Structured data — organisation by default, overridable per route.
    const id = 'vnr-structured-data';
    document.getElementById(id)?.remove();

    if (structuredData || !noIndex) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      script.textContent = JSON.stringify(
        structuredData
          ? { '@context': 'https://schema.org', ...structuredData }
          : organizationSchema(),
      );
      document.head.appendChild(script);
    }

    return () => {
      document.getElementById(id)?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [descriptionOverride, noIndex, path, titleOverride]);

  return null;
}

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const HERO_PRELOAD_ID = 'vnr-hero-preload';

/**
 * Adds or removes the hero-image preload, depending on the route.
 *
 * The effect must be IDEMPOTENT and must clean up after itself, because these
 * pages are lazily loaded and a visitor can move between them freely:
 *   - called with true  -> create the tag if it is not already there
 *   - called with false -> remove it, whether this render or a previous one
 *     put it there
 *
 * Re-adding an existing tag would stack duplicate <link> elements in <head> on
 * every home-page revisit, so the lookup is by id first.
 */
function setHeroPreload(shouldPreload) {
  const existing = document.getElementById(HERO_PRELOAD_ID);

  if (!shouldPreload) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const link = document.createElement('link');
  link.id = HERO_PRELOAD_ID;
  link.rel = 'preload';
  link.as = 'image';
  link.href = '/images/Hero.png';
  link.setAttribute('fetchpriority', 'high');
  document.head.appendChild(link);
}

export default Seo;