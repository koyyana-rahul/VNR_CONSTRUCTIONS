import { Link } from 'react-router-dom';
import { Container } from '../common/Container.jsx';
import { Section } from '../common/Section.jsx';
import { SectionHeading } from './Button.jsx';
import { Reveal } from '../motion/Reveal.jsx';
import { cn } from '../../utils/cn.js';

/**
 * Page hero used by every inner page (About, Services, Process, …).
 *
 * Kept compact so inner pages do not spend a whole viewport above the fold on
 * a title. Uses a subtle mist background rather than photography so the page
 * content becomes the focus immediately.
 *
 * `breadcrumbs` render as a real <nav aria-label="Breadcrumb"> with an
 * ordered list, per the WAI-ARIA breadcrumb pattern.
 *
 * ---------------------------------------------------------------------------
 * SCOPE — READ BEFORE ADDING A PAGE
 * ---------------------------------------------------------------------------
 * This component renders an IVORY band and is now used by only two routes:
 * `/privacy-policy` and `/services/:slug`. It is deliberately NOT the default
 * page introduction any more — see <PageIntro> below.
 *
 * The four "Worth Seeing" pages (Projects, Packages, Cost Estimator, Quality
 * Standards) used to use this too, which is where the cream band and the
 * `Home / Projects` trail in the brief's screenshot came from: neither exists
 * anywhere on the reference pages. <PageIntro> replaced it there rather than
 * this component being edited, so the two routes that legitimately want a
 * breadcrumb keep theirs untouched.
 */
export function PageHero({ eyebrow, title, lead, breadcrumbs, children }) {
  return (
    <Section tone="mist" spacing="tight" className="border-b border-line">
      <Container size="page">
        {breadcrumbs?.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-fine text-text-muted">
              {breadcrumbs.map((crumb, index) => (
                <li key={crumb.label} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-line-strong">
                      /
                    </span>
                  )}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 transition-colors hover:text-brand-gold-muted hover:underline"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-text">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}

          <h1 className="mt-4 font-display text-h1 font-extrabold tracking-[-0.025em] text-brand-black text-balance">
            {title}
          </h1>

          {lead && <p className="mt-5 text-lead text-text">{lead}</p>}

          {children}
        </div>
      </Container>
    </Section>
  );
}

/**
 * ============================================================================
 * PAGE INTRO — the standard page opening, copied from the reference pages
 * ============================================================================
 *
 * Home, Services, About and Contact do not open with a component. They open
 * with exactly this, inline:
 *
 *     <div className="bg-navy pt-16 sm:pt-20 lg:pt-24">
 *       <Container size="page">
 *         <Reveal>
 *           <SectionHeading eyebrow="…" title="…" as="h1" lead="…" />
 *         </Reveal>
 *       </Container>
 *     </div>
 *
 * Identical on all three inner reference pages — same ground, same top spacing,
 * same heading treatment. That repetition is exactly what a shared component is
 * for, so it is captured here once and the four Worth Seeing pages use it.
 *
 * WHAT THIS CHANGES, AND WHY IT MATTERS
 * -------------------------------------
 * The previous opening was <PageHero>, which produced two things the reference
 * pages do not have at all:
 *
 *   1. An IVORY (#F8F7F2) band. That is the cream page background visible at
 *      the top of the Projects screenshot. On a site whose every other section
 *      is navy, it read as an unrelated theme pasted above the real page.
 *
 *   2. A `Home / Projects` breadcrumb with `mb-6` reserved beneath it. Removing
 *      the trail without removing that margin would have left a hole, so the
 *      whole opening is replaced rather than patched.
 *
 * SPACING
 * `pt-16 sm:pt-20 lg:pt-24` is the reference pages' own value, carried over
 * unchanged. It replaces the removed breadcrumb AND its `mb-6` in one step —
 * no negative margin and no magic offset, so the first section still starts at
 * the same distance below the header as it does on Services and About.
 *
 * `as="h1"` keeps exactly one `h1` per page and keeps the document outline
 * identical to the reference pages.
 */
export function PageIntro({ eyebrow, title, lead, children, className }) {
  return (
    <div className={cn('bg-navy pt-16 sm:pt-20 lg:pt-24', className)}>
      <Container size="page">
        <Reveal>
          <SectionHeading eyebrow={eyebrow} title={title} as="h1" lead={lead} />
        </Reveal>
        {children}
      </Container>
    </div>
  );
}

export default PageHero;