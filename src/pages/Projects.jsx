import { useEffect, useMemo, useState } from 'react';
import { Camera } from 'lucide-react';
import { Seo } from '../components/common/Seo.jsx';
import { PageIntro } from '../components/common/PageHero.jsx';
import { Container } from '../components/common/Container.jsx';
import { Section } from '../components/common/Section.jsx';
import { SectionHeading, Button } from '../components/common/Button.jsx';
import { SurfaceCard } from '../components/common/SurfaceCard.jsx';
import { DataNotice } from '../components/common/DataNotice.jsx';
import { ProjectCard } from '../components/projects/ProjectCard.jsx';
import { FilterTabs } from '../components/projects/FilterTabs.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { CtaBanner } from '../components/home/CtaBanner.jsx';
import { ROUTES } from '../config/site.js';
import { company } from '../config/company.js';
import {
  fetchProjects,
  PROJECT_CATEGORIES,
  hasPlaceholderProjects,
  hasVerifiedProjects,
} from '../data/projects.js';

const ALL = 'all';

/**
 * ============================================================================
 * PROJECT PORTFOLIO
 * ============================================================================
 *
 * Demonstrates all four required states explicitly:
 *   1. LOADING — skeleton cards keep the grid height stable while the
 *      simulated fetch resolves, so there is no layout jump.
 *   2. ERROR   — if the fetch rejects for any reason other than an abort, a
 *      real message with a working Retry button is shown. Never a blank page.
 *   3. EMPTY   — a filter with no matches renders the EmptyState, not an
 *      empty <ul>.
 *   4. LOADED  — the filtered grid, announced politely to screen readers so
 *      the result count changes are perceivable without sight.
 *
 * The abort controller in the effect prevents a state update after unmount,
 * which is the classic source of React warnings during fast navigation.
 * ============================================================================
 */
export function Projects() {
  const [projects, setProjects] = useState(null); // null = loading
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(ALL);

  // Bumped to kick off a refetch (used by the Retry button).
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchProjects({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        /* ONLY VERIFIED RECORDS REACH THE PUBLIC GRID.

           The fetch still returns every record — the test suite exercises the
           cards, filters and detail pages against them — but a portfolio that
           publishes "Sample Entry" projects underplays a new business as much as
           an inflated one overstates it. `verifiedProjects` in data/projects.js
           is the single switch: drop a real project in with `verified: true`
           and it appears here with no change to this file. */
        setProjects(data.filter((p) => p.verified));
        setError(null);
      })
      .catch((err) => {
        // An abort is an expected navigation, not a failure.
        if (err.name === 'AbortError') return;
        setProjects(null);
        setError(err);
      });

    return () => controller.abort();
  }, [attempt]);

  const counts = useMemo(() => {
    const map = { [ALL]: projects?.length ?? 0 };
    projects?.forEach((p) => {
      map[p.category] = (map[p.category] ?? 0) + 1;
    });
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    return activeCategory === ALL
      ? projects
      : projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const tabOptions = [{ id: ALL, label: 'All' }, ...PROJECT_CATEGORIES];

  return (
    <>
      <Seo
          path={ROUTES.projects}
          title={`Completed Projects — ${company.name}`}
          description={`Completed construction and interiors projects by ${company.name} in ${company.serviceAreas.list.join(' and ')}. Only verified work is published, with site photography.`}
        />

      {/* <PageIntro>, not <PageHero>.

          The breadcrumb trail and the ivory band it sat in are both gone: the
          reference pages (Services, About, Contact) open with a navy heading
          block and no path indicator, so keeping one here is what made this
          page look like a different site. Its `pt-16 sm:pt-20 lg:pt-24` is the
          reference pages' own spacing, so the section below starts at exactly
          the same distance from the header as it does everywhere else — with no
          leftover `mb-6` from the removed trail. */}
      <PageIntro
        eyebrow="Portfolio"
        title="Our completed work."
        lead="Every project published here has been built by us and verified, with its own site photography. We would rather show you nothing than show you work we have not done."
      />

      {/* `navy2`, not `white`.

         Home, Services, About and Contact put every content section on the navy
         family (`navy` / `navy2`) and their cards use the dark `.glass-card`
         treatment. This page was the only portfolio on the site sitting on an
         ivory ground with ivory cards, which is exactly why it read as a
         different website rather than an extension of the same one.

         `navy2` (#071727) matches About / Services / Contact rather than the
         deeper `navy`, so the page sits at the same depth as its siblings. */}
      <Section tone="navy2">
        <Container size="page">
          <SectionHeading
            eyebrow="Browse"
            title="Filter the portfolio."
            as="h2"
            className="sr-only"
          />

          {/* Both of these are conditional on there being something real to browse.

             With no verified records the page renders the "portfolio is being
             compiled" panel instead, and a filter bar whose every count is 0
             would be a row of dead controls above an empty result — the kind of
             decoration the brief asks to be removed.

             The warning notice is retained for the case where SOME records are
             verified and others are still pending, so a partially-built portfolio
             still discloses it. */}
          {hasPlaceholderProjects && hasVerifiedProjects && (
            <DataNotice tone="warning" title="Portfolio in progress" className="mb-8">
              Some categories are still being compiled. Every project published
              here has been completed and verified with VNR; records appear once
              their photography and details are confirmed.
            </DataNotice>
          )}

          {hasVerifiedProjects && (
            <FilterTabs
              options={tabOptions}
              activeId={activeCategory}
              onChange={setActiveCategory}
              counts={counts}
              panelId="projects-results"
              label="Filter projects by category"
            />
          )}

          {/* ---- LOADING ---- */}
          {projects === null && !error && (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="mt-10"
            >
              <span className="sr-only">Loading projects…</span>
              <ul
                aria-hidden="true"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
              >
                {Array.from({ length: 6 }, (_, i) => (
                  <li key={i}>
                    {/* The skeleton is a SurfaceCard with `pad="none"` so the
                        loading state is the SAME box the loaded card becomes —
                        same border, same radius, same height. It was a separate
                        hand-rolled shell, which meant the grid jumped the moment
                        the skeletons were replaced. */}
                    {/* Skeleton blocks.

                        `bg-white/5` rather than `bg-brand-mist`: brand-mist is
                        #102A3D, which on the `navy2` (#071727) section this now
                        sits on differs by only a few units — the loading state
                        rendered as a solid block with no visible structure, so
                        the grid appeared to load with nothing in it. A low-alpha
                        white tint is the standard skeleton on a dark ground and
                        stays visible at every surface depth. */}
                    <SurfaceCard pad="none" className="overflow-hidden">
                      <div className="aspect-[16/10] w-full animate-pulse bg-white/5 motion-reduce:animate-none" />
                      <div className="space-y-3 p-5">
                        <div className="h-3 w-24 animate-pulse rounded bg-white/5 motion-reduce:animate-none" />
                        <div className="h-5 w-3/4 animate-pulse rounded bg-white/5 motion-reduce:animate-none" />
                        <div className="h-3 w-full animate-pulse rounded bg-white/5 motion-reduce:animate-none" />
                        <div className="h-3 w-5/6 animate-pulse rounded bg-white/5 motion-reduce:animate-none" />
                      </div>
                    </SurfaceCard>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ---- ERROR ----
              The failure panel is a SurfaceCard too, so a fetch error looks
              like part of the page rather than a raw alert that appeared.
              `role="alert"` stays on the wrapper: this is the one place that
              must interrupt, because the visitor asked for data and did not get
              it. */}
          {error && (
            <div role="alert" className="mt-10">
              <SurfaceCard className="flex flex-col items-center px-6 py-14 text-center">
                <h3 className="font-display text-h4 font-bold text-strong">
                  We could not load the portfolio.
                </h3>
                <p className="mt-2 max-w-sm text-fine text-text">
                  Something went wrong fetching the project list. Please try again —
                  if it keeps happening, contact us directly and we will help.
                </p>
                <Button
                  onClick={() => {
                    setProjects(null);
                    setError(null);
                    setAttempt((n) => n + 1);
                  }}
                  variant="goldGradient"
                  size="md"
                  className="mt-6"
                >
                  Try again
                </Button>
              </SurfaceCard>
            </div>
          )}

          {/* ---- NO VERIFIED PROJECTS YET ----
              A genuinely different state from "your filter matched nothing", and
              it needs genuinely different words.

              `EmptyState` says "this category is still being compiled, try
              another filter" — which is wrong here, because there is nothing to
              filter. Saying "try another filter" to a visitor who can see no
              filters at all is worse than saying nothing.

              So when there are no verified records the filter bar is not
              rendered either, and this panel explains the actual position —
              VNR is new, the portfolio is being compiled, and the fastest way to
              see the work is to ask for it directly. */}
          {projects !== null && !error && projects.length === 0 && (
            <div className="mt-10">
              <SurfaceCard className="flex flex-col items-center px-6 py-14 text-center">
                <span
                  aria-hidden="true"
                  className="grid size-12 place-items-center rounded-full border border-gold/30 text-gold"
                >
                  <Camera className="size-5" strokeWidth={1.5} />
                </span>
                <h2 className="mt-5 font-display text-h3 font-bold text-strong">
                  Our project portfolio is being compiled.
                </h2>
                <p className="mt-3 max-w-lg text-lead text-text">
                  VNR Constructions is a new business, and we would rather show
                  you nothing than show you work we have not done. Completed
                  projects, with their own site photography, appear here as soon
                  as they are verified.
                </p>
                <p className="mt-4 max-w-lg text-fine text-text-muted">
                  If you have a plot or a project in mind, we can walk you through
                  comparable work and a realistic scope for your own site.
                </p>
                <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
                  <Button to={ROUTES.contact} variant="goldGradient" size="lg" fullWidth className="sm:w-auto">
                    Discuss your project
                  </Button>
                  <Button to={ROUTES.services} variant="outline" size="lg" fullWidth className="sm:w-auto">
                    See our services
                  </Button>
                </div>
              </SurfaceCard>
            </div>
          )}

          {/* ---- LOADED ---- */}
          {projects !== null && !error && projects.length > 0 && (
            <>
              <p aria-live="polite" className="sr-only">
                {filtered.length === 0
                  ? 'No projects match this category.'
                  : `${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'} shown.`}
              </p>

              {/* The tabpanel the filter tabs point at via aria-controls. */}
              {filtered.length > 0 ? (
                <ul
                  id="projects-results"
                  role="tabpanel"
                  aria-label={`Projects, filtered by ${
                    PROJECT_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'all categories'
                  }`}
                  className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
                >
                  {filtered.map((project) => (
                    <li key={project.id} className="h-full">
                      <ProjectCard project={project} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div id="projects-results" role="tabpanel" aria-label="Projects" className="mt-10">
                  <EmptyState />
                </div>
              )}
            </>
          )}
        </Container>
      </Section>

      <CtaBanner />
    </>
  );
}

export default Projects;