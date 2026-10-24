import { Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { pageTransition } from './variants.js';
import { RouteFallback } from '../common/RouteFallback.jsx';

/**
 * ============================================================================
 * PAGE TRANSITION — a quiet cross-fade between routes
 * ============================================================================
 *
 * WHY THIS FILE IS SMALL
 * The `pageTransition` variant was already defined in `variants.js` and
 * imported nowhere — the intent existed, the wiring did not. This is that
 * wiring, and nothing more.
 *
 * WHAT IT DOES
 * Wraps the route outlet in an `AnimatePresence` keyed on the pathname, so a
 * route change fades the old page out and the new one in. Deliberately small:
 * an 8px vertical drift plus an opacity fade, using the shared
 * `EASE`/`DURATION` tokens so it matches every other animation on the site.
 *
 * WHY IT LIVES INSIDE <Layout>, NOT WRAPPING IT
 * `<Layout>` owns the header, footer and floating action. If the transition
 * wrapped `<Layout>` those would remount on every navigation — the header would
 * lose its scroll state and the logo would re-decode. Because `Layout` renders
 * `<main>` and `PageTransition` renders inside it, the shared chrome is
 * untouched and only the page content animates.
 *
 * `mode="wait"` RATHER THAN THE DEFAULT
 * The default ("sync") renders both pages at once during a cross-fade, so two
 * full pages of content overlap for the duration — with two dark backgrounds
 * that reads as a flicker, and both are briefly in the tab order. "wait" runs
 * the exit to completion before the enter starts, so exactly one page exists at
 * a time. The trade is a slightly longer transition, which at these durations
 * (~200ms out, ~300ms in) is imperceptible.
 *
 * `initial={false}`
 * Without it, the FIRST page would animate in on a cold load, on a direct link,
 * and on a refresh — i.e. the animation would play exactly when the visitor is
 * waiting for content. Suppressing the mount animation means animation happens
 * only on real navigation.
 *
 * THE SUSPENSE BOUNDARY LIVES HERE, INSIDE THE TRANSITION
 * Routes are code-split, so the new page suspends while its chunk downloads.
 * `<RouteFallback>` reserves 60vh and announces politely, so a slow chunk shows
 * a loading state rather than a blank page. Keeping the boundary inside means
 * the fallback fades in with the page instead of the whole outlet vanishing and
 * being replaced.
 *
 * REDUCED MOTION
 * `prefers-reduced-motion` short-circuits to a plain `Suspense` with no
 * AnimatePresence at all. No `m.*`, no opacity tween, no exit delay — the
 * route swaps immediately, which is the correct behaviour, not merely a faster
 * version of the animation.
 */
export function PageTransition({ children }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  if (reduced) {
    return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={pathname}
          variants={pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {children}
        </m.div>
      </AnimatePresence>
    </Suspense>
  );
}

export default PageTransition;