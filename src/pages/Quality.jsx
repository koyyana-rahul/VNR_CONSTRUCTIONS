import { Seo } from '../components/common/Seo.jsx';
import { PageIntro } from '../components/common/PageHero.jsx';
import { cn } from '../utils/cn.js';
import { Container } from '../components/common/Container.jsx';
import { Section } from '../components/common/Section.jsx';
import { SectionHeading, Button } from '../components/common/Button.jsx';
import { SurfaceCard } from '../components/common/SurfaceCard.jsx';
import { SmartImage } from '../components/common/SmartImage.jsx';
import { DataNotice } from '../components/common/DataNotice.jsx';
import { Reveal } from '../components/motion/Reveal.jsx';
import { IconBadge } from '../components/common/IconBadge.jsx';
import { CtaBanner } from '../components/home/CtaBanner.jsx';
import { ROUTES } from '../config/site.js';
import { qualityStandards } from '../data/quality.js';

/**
 * Column count of the per-trade checklist grid at `lg` and above.
 *
 * Declared once because the trailing-orphan rule below divides by it. Keeping it
 * as a named value means changing the grid to four columns is a one-line edit
 * and the orphan handling follows automatically, instead of the two drifting
 * apart and the section silently growing a hole in its last row.
 */
const QUALITY_COLUMNS = 3;

/**
 * QUALITY PAGE
 *
 * Full per-trade checklists. Deliberately avoids concrete grades, mix ratios,
 * thicknesses, brand names and warranty periods — the brief prohibits
 * publishing unsupported engineering specifications, so the page states
 * plainly that exact requirements live in the written agreement.
 */
export function Quality() {
  return (
    <>
      <Seo path={ROUTES.quality} />

      {/* <PageIntro> — navy opening, no breadcrumb. See Projects.jsx for why. */}
      <PageIntro
        eyebrow="Quality standards"
        title="Inspected while it is still cheap to fix."
        lead="Every trade on site has an inspection point. The pattern is consistent: look at the work before the next trade covers it, and record what was checked."
      />

      <Section tone="navy2">
        <Container size="page">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
            <Reveal className="lg:col-span-5">
              <SectionHeading
                eyebrow="The principle"
                title="A defect closed early is an inconvenience. Closed late, it is a rebuild."
                as="h2"
              />
              <div className="mt-6 flex flex-col gap-4 text-lead text-text">
                <p>
                  Inspections exist because remediation cost rises sharply with
                  time. A foundation issue caught before the next stage is
                  arithmetic; the same issue found after handover is demolition.
                </p>
                <p>
                  So each stage is signed off before it is covered, and the
                  checks are recorded rather than assumed. You can see what was
                  inspected and when.
                </p>
              </div>
            </Reveal>

            <Reveal delay={80} className="lg:col-span-7">
              <DataNotice tone="warning" title="On engineering specifications">
                This page describes VNR&apos;s inspection practice. It does not
                publish concrete grades, mix designs, thicknesses, brand names or
                warranty periods, because those are specific to your design and
                site and belong in your written agreement and specifications.
              </DataNotice>

              <SurfaceCard className="mt-8">
                <h3 className="font-display text-h4 font-bold text-strong">
                  What every stage has in common
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {[
                    'Inspected before the next trade covers the work.',
                    'Recorded against the stage, not left to memory.',
                    'Snags listed, assigned and closed before the stage is signed off.',
                    'Materials approved with you before procurement, not after.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-fine text-text">
                      <span
                        aria-hidden="true"
                        className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-brand-gold"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </SurfaceCard>

              {/* THE DRAWING LIVES HERE, NOT BESIDE THE TEXT.

                  It used to sit in the left column, under the two paragraphs.
                  That column then ran roughly 535px taller than this one — the
                  notice and the checklist card ended about a third of the way
                  down — so the section presented a tall left edge and a large
                  empty block to its right. Measured at 1440, the right column
                  ended at ~205px while the left ran to ~740px.

                  Moving it here balances the pair: the left column is now just
                  the heading and its two paragraphs, and the right column is the
                  notice, the card and the drawing — a stack that fills its own
                  height instead of leaving the page half empty.

                  The drawing has a paper-white ground baked into the SVG
                  (#FCFBF8 -> #EDEBE3). That is correct for a light section, but
                  on this navy ground it renders as the brightest object on the
                  page — a white slab pulling the eye off the heading it is
                  meant to support. Recolouring supplied artwork is not an
                  option, so it is framed instead: a gold hairline and a shadow
                  present the light plate as a deliberate drawing in a mount,
                  which is what a technical drawing on a dark wall looks like. */}
              <figure className="mt-10 hidden lg:block">
                <SmartImage
                  src="/images/quality-interiors.svg"
                  alt="Architectural perspective drawing of a finished interior space"
                  ratio="3/2"
                  sizes="(min-width: 1024px) 44rem, 100vw"
                  rounded
                  className="border border-gold-subtle shadow-card"
                />
                <figcaption className="mt-3 text-fine text-text-muted">
                  Quality is a drawing-board process: everything checked is
                  recorded before the next trade covers it.
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* ---- Per-trade checklists ---- */}
      <Section tone="navy">
        <Container size="page">
          <Reveal>
            <SectionHeading
              eyebrow="By trade"
              title="What gets checked, trade by trade."
              as="h2"
              align="center"
            />
          </Reveal>

          {/* THE TRAILING ORPHAN

              There are seven trades and the grid is three columns, so the last
              row held a single card against two empty cells — visible as a hole
              in the bottom-right of the section, which is exactly the
              "distracting gap" the brief calls out.

              `QUALITY_COLUMNS` and the `%` test below detect that case from the
              DATA rather than hard-coding "the seventh card". A remainder of 1
              is the only case that leaves a genuinely orphaned card, so that is
              the only case that is widened:

                6 items -> 3,3      remainder 0 -> normal cards
                7 items -> 3,3,1    remainder 1 -> last card spans the row
                8 items -> 3,3,2    remainder 2 -> normal cards

              If a trade is added or removed the layout still resolves correctly,
              which a hard-coded index would not. Below `lg` nothing changes: the
              grid is one or two columns, so no row is ever orphaned and the span
              does not apply. */}
          <div
            className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {qualityStandards.map((item, index) => {
              const isTrailingOrphan =
                index === qualityStandards.length - 1 &&
                qualityStandards.length % QUALITY_COLUMNS === 1;

              return (
              <Reveal
                key={item.id}
                delay={Math.min(index, 6) * 50}
                className={cn(
                  'flex h-full flex-col',
                  isTrailingOrphan && 'sm:col-span-2 lg:col-span-3',
                )}
              >
                {/* Same card as Packages and Projects. The `h-full` sits on the
                    Reveal so the surface stretches and the ragged bottom edge
                    three cards of differing checklist length produced is gone. */}
                <SurfaceCard className="flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <IconBadge
                      name={item.icon}
                      size="lg"
                      shape="square"
                      strokeWidth={1.75}
                    />
                    <span className="font-display text-label font-bold tracking-[0.16em] text-brand-gold-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-5 text-balance font-display text-h4 font-bold text-strong">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-fine leading-relaxed text-text-muted">
                    {item.summary}
                  </p>

                  {/* A card spanning the full row is three times the width, so its checklist
                      runs in two columns once there is room. Without this the
                      widened card would be one narrow list adrift in a very wide
                      panel — the orphan traded for a different imbalance. */}
                  <ul
                    className={cn(
                      'mt-5 flex flex-1 flex-col gap-2.5 border-t border-line pt-5',
                      isTrailingOrphan && 'sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-2.5 sm:content-start',
                    )}
                  >
                    {item.checks.map((check) => (
                      <li key={check} className="flex items-start gap-2.5 text-fine text-text">
                        <span
                          aria-hidden="true"
                          className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-brand-gold"
                        />
                        {check}
                      </li>
                    ))}
                  </ul>
                </SurfaceCard>
              </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* ---- Closing CTA ----
          `white`, NOT `mist`.

          This was a second consecutive `mist` section directly after the trade
          grid, and both resolve to the same `--color-ivory` (#F8F7F2). Measured
          in the browser: section 3 and section 4 both computed to
          rgb(248, 247, 242) — literally no boundary between the end of the
          checklist grid and the closing statement, so the page read as one long
          undifferentiated ivory block and the CTA looked like it belonged to
          the grid above it.

          `white` restores the white -> mist -> white rhythm that Projects and
          Packages already use, so the closing statement lands as its own band.
          `spacing="tight"` because it is a short closing statement, not a
          content section, and `default` gave it more vertical air than its
          content warranted. */}
      <Section tone="navy2" spacing="tight">
        <Container size="page">
          <div className="flex flex-col items-center gap-5 text-center">
            <h2 className="max-w-2xl font-display text-h2 font-bold text-strong text-balance">
              Want to see how a specification is written in practice?
            </h2>
            <p className="max-w-xl text-lead text-text">
              Ask for a worked estimate during the consultation and we will walk
              you through exactly what is included.
            </p>
            <Button to={ROUTES.contact} variant="goldGradient" size="lg" className="mt-2">
              Book a consultation
            </Button>
          </div>
        </Container>
      </Section>

      <CtaBanner />
    </>
  );
}

export default Quality;