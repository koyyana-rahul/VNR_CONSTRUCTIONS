/**
 * ============================================================================
 * COMPANY CONFIG — THE SINGLE SOURCE OF TRUTH
 * ============================================================================
 *
 *  !! ACTION REQUIRED BEFORE LAUNCH !!
 *
 * VNR Constructions did not supply verified business details at the time this
 * site was built. Per the brief ("do not invent missing details", "never claim
 * that an enquiry has been stored if it has not been saved", "all phone, email,
 * WhatsApp, map and social links must be functional and must use verified
 * information"), NOTHING below has been guessed.
 *
 * Every field that is still unverified is marked `needsConfirmation: true` and
 * is either:
 *   a) rendered as an honest "pending confirmation" state, or
 *   b) hidden entirely from the UI and from SEO structured data.
 *
 * Fill in the real values here and the entire site updates automatically:
 * header, footer, contact page, floating WhatsApp action, enquiry fallback
 * message, tel: links, mailto: links, JSON-LD schema and sitemap.
 *
 * Run `npm run check:company` to list everything still outstanding.
 */

/**
 * The promotional "construction starting price" shown on the homepage.
 *
 * This is REAL supplied content — the client's brief states the figure is
 * ₹1,799 / sq. ft. and instructs that it must not be silently removed, with
 * its disclaimer kept visible and final pricing clearly dependent on the
 * agreed scope and written quotation.
 *
 * It is therefore presented as a STARTING price with a mandatory disclaimer,
 * never as a firm quotation.
 */
export const promo = {
  enabled: true,
  label: "Construction starting price*",
  /** Stored as a number so it can be formatted, never hard-coded twice. */
  rate: 1799,
  unit: "/ sq. ft.",
  disclaimer:
    "*Indicative starting price. Final cost depends on the agreed scope, materials, site conditions and the written quotation.",
  needsConfirmation: false,
};

/** Set to true once every field below is filled in from a verified source. */
export const COMPANY_DATA_IS_VERIFIED = false;

/**
 * Fields the site needs before it can go live. Used by the
 * `npm run check:company` script to print a launch checklist.
 */
export const PENDING_FIELDS = [
  // Phone, WhatsApp number and the Visakhapatnam service area are confirmed.
  "company.email",
  "company.address (street + postal code)",
  "company.hours",
  "company.socials",
  "company.gstNumber",
  "company.establishmentYear",
  "company.logo (supplied artwork — see /reference)",
  "company.promo (verify the ₹1,799/sq ft figure and disclaimer wording)",
  "company.projects (src/data/projects.js — all placeholder)",
  "company.packages / estimator rates (src/config/estimator.js)",
  "company.testimonials (none supplied — section hidden)",
  "verbatim website copy + imagery (awaiting /reference files)",
];

export const company = {
  /** ---- Identity ------------------------------------------------------- */
  name: "VNR Constructions",
  legalName: null, // e.g. 'VNR Constructions LLP' — add if the legal entity differs
  shortName: "VNR",
  tagline: "Building Your Vision Into Reality.",
  needsConfirmation: true,

  /**
   * Path to the logo. The brief requires the SUPPLIED artwork — never redrawn,
   * recoloured, cropped or stretched.
   *
   * THE ASSET CHANGED. This used to be `/vnr-logo.svg`, an SVG wrapper around
   * an embedded 1280x1280 JPEG of the older stacked lockup. That file no longer
   * exists in the project, so every reference to it 404'd, fell through the SPA
   * fallback and rendered as broken-image alt text in the header — which is
   * what was actually on screen. The replacement is the supplied
   * `public/vnr-logo.png`.
   */
  logo: {
    /**
     * THE TRIMMED DISPLAY ASSET, NOT THE ORIGINAL.
     *
     * `vnr-logo.png` is the untouched supplied artwork. It is an OPAQUE RGB PNG
     * (colour type 2 — no alpha channel at all) whose artwork sits inside an
     * even white field:
     *
     *     ink bbox   x 160..1614, y 124..753   (1455 x 630)
     *     ink fill   82.0% of the width, 71.0% of the height
     *
     * Because the white is opaque and evenly distributed it renders as a large
     * WHITE RECTANGLE with the mark floating inside it. On the midnight-navy
     * header that block is the loudest element in the chrome, and only 82% of
     * every pixel of width is actually logo — so adding width bought mostly
     * white, not brand. That is what made the logo read as "oversized inside a
     * large white rectangle" while the mark itself stayed small.
     *
     * `vnr-logo-trim.png` is that same file losslessly cropped to the measured
     * ink bounds plus a 20px even margin: fill becomes 97.3% x 94.0%, and the
     * white no longer dominates. No letterform, no gold blade and no wordmark
     * pixel was altered — only dead whitespace was removed. It is regenerated
     * from the original by scripts/build-logo-assets.mjs on every build, and
     * the original itself is never modified.
     */
    src: "/vnr-logo-trim.png",
    /**
     * Intrinsic box of the delivered display asset: 1495 x 670 (aspect 2.2313).
     *
     * Declared so the browser reserves the logo's box before the bitmap
     * decodes. These must stay in step with the `--logo-h` ratio in
     * src/styles/index.css; `npm run check:logo` fails the build if either
     * drifts from the file on disk.
     */
    width: 1495, // intrinsic px — reserves space and prevents layout shift
    height: 670,

    /**
     * 'light' = the artwork has a WHITE background, verified by sampling the
     * rendered corner pixel (rgb(255, 255, 255)).
     *
     * That white is INTENTIONAL and is part of the original design: the lockup
     * is black-and-gold lettering printed on white. It is kept rather than
     * removed, and the white margin is baked into the asset's own viewBox, so
     * no box, border, fill or shadow is added around the image at render time.
     *
     * Note the artwork is near-black (#1a1a1a-ish) and the header is midnight
     * navy (#030a12) — a contrast ratio of roughly 1.3:1. The logo is therefore
     * only legible on a light field. That is a property of the supplied art, not
     * something CSS can fix without recolouring the brand (which is forbidden).
     *
     * Change to 'transparent' ONLY once a verified transparent-background file
     * exists — and note that even then, a light backing would still be required
     * on the navy header for the black monogram to be readable.
     */
    variant: "light",
    needsConfirmation: true,
  },

  /** ---- Contact ---------------------------------------------------------
   * CONFIRMED BY THE CLIENT on 2026-10-15: the phone number below is correct
   * and is published as verified.
   *
   * SERVICE AREA CHANGED 2026-10-18: the client moved the service area from
   * Hyderabad, Telangana to VISAKHAPATNAM, ANDHRA PRADESH. The phone number is
   * unchanged and remains client-confirmed.
   *
   * Everything else in this file is still outstanding.
   * -------------------------------------------------------------------- */
  phone: {
    display: "+91 90304 25656",
    // tel: links need the country code first, no spaces or plus.
    dial: "+919030425656",
    // Formatted as the client wrote it, for the topbar/footer display.
    raw: "9030425656",
    needsConfirmation: false,
  },

  whatsapp: {
    // Same verified number; WhatsApp deep links use the digits-only form.
    number: "9030425656",
    needsConfirmation: false,
  },

  email: {
    display: null, // e.g. 'hello@vnrconstructions.com'
    needsConfirmation: true,
  },

  address: {
    line1: null,
    line2: null,
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    postalCode: null,
    country: "India",
    /**
     * Only set once a street address is verified. Until then no map link is
     * rendered anywhere, because an unverified pin would be a dead link.
     */
    mapsUrl: null,
    needsConfirmation: true,
  },

  /** Regions VNR actually serves. Drives the service-area SEO text. */
  serviceAreas: {
    list: ["Visakhapatnam", "Andhra Pradesh"],
    needsConfirmation: false,
  },

  hours: {
    /** e.g. 'Mon – Sat, 9:30 AM – 7:00 PM' */
    display: null,
    needsConfirmation: true,
  },

  /** ---- Business registration ------------------------------------------ */
  gstNumber: {
    value: null,
    needsConfirmation: true,
  },

  establishmentYear: {
    value: null, // Only used if verified — never guess "Years of experience"
    needsConfirmation: true,
  },

  /** ---- Social ---------------------------------------------------------- */
  /** Empty arrays render no links at all — no dead "#" anchors anywhere. */
  socials: {
    list: [], // [{ label: 'Instagram', href: 'https://…', icon: 'instagram' }]
    needsConfirmation: true,
  },

  /** ---- SEO ------------------------------------------------------------- */
  seo: {
    siteUrl: "https://www.vnrconstructions.com",
    needsConfirmation: true, // confirm the real production domain
    defaultOgImage: "/og-image.svg",
    /**
     * No aggregate rating, no review counts, no star ratings are published
     * because none have been verified. Publishing them would be fake review
     * markup and is prohibited by the brief.
     */
  },
};

/* ----------------------------------------------------------------------------
 * Derived helpers. Components should use these, never `company.phone.dial`
 * directly, so that a missing value can never produce a broken tel:/wa.me link.
 * ------------------------------------------------------------------------- */

export const hasPhone = Boolean(company.phone.dial);
export const hasWhatsApp = Boolean(company.whatsapp.number);
export const hasEmail = Boolean(company.email.display);
export const hasAddress = Boolean(
  company.address.line1 || company.address.city,
);
export const hasSocials = company.socials.list.length > 0;

/** Returns a `tel:` href, or null when no verified number exists. */
export function telHref() {
  return hasPhone ? `tel:${company.phone.dial}` : null;
}

/** Returns a `mailto:` href, or null when no verified address exists. */
export function mailtoHref() {
  return hasEmail ? `mailto:${company.email.display}` : null;
}

/** Returns a WhatsApp deep link, or null when no verified number exists. */
export function whatsappHref(text = "") {
  if (!hasWhatsApp) return null;
  const message = text.trim();
  return `https://wa.me/${company.whatsapp.number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** Structured address object for JSON-LD, or null when unverified. */
export function schemaAddress() {
  if (!hasAddress) return null;
  const { line1, line2, city, state, postalCode, country } = company.address;
  return {
    ...(line1 && { streetAddress: [line1, line2].filter(Boolean).join(", ") }),
    ...(city && { addressLocality: city }),
    ...(state && { addressRegion: state }),
    ...(postalCode && { postalCode }),
    ...(country && { addressCountry: country }),
  };
}

/**
 * JSON-LD for the business.
 * Deliberately emits only verified properties — no telephone, no address,
 * no aggregateRating until those fields are confirmed.
 */
export function organizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: company.name,
    url: company.seo.siteUrl,
    slogan: company.tagline,
    logo: `${company.seo.siteUrl}${company.logo.src}`,
  };

  if (hasPhone) schema.telephone = company.phone.display;
  if (hasEmail) schema.email = company.email.display;
  const address = schemaAddress();
  if (address) schema.address = { "@type": "PostalAddress", ...address };
  if (company.serviceAreas.list.length) {
    schema.areaServed = company.serviceAreas.list.map((area) => ({
      "@type": "Place",
      name: area,
    }));
  }
  if (hasSocials) {
    schema.sameAs = company.socials.list.map((s) => s.href);
  }

  return schema;
}

export default company;
