import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { m } from 'motion/react';
import {
  ChevronDown,
  Images,
  Package,
  Calculator,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../utils/cn.js';

/**
 * Icon for a "Worth Seeing" destination, chosen by name from the nav data.
 *
 * Mapped here rather than passed as a component in `navSecondary`, because that
 * file is plain content consumed by the drawer and the footer too — storing JSX
 * in a data module is what makes data files awkward to edit safely.
 *
 * An unknown name renders nothing rather than throwing, so adding a nav entry
 * without an icon degrades to a clean text-only row instead of breaking the
 * header.
 */
const NAV_ICONS = { Images, Package, Calculator, ShieldCheck };

function NavIcon({ name }) {
  const Icon = NAV_ICONS[name];
  if (!Icon) return null;
  return <Icon className="size-4" strokeWidth={1.75} />;
}

/**
 * Panel entrance.
 *
 * A short 4px rise plus a fade on the shared `EASE` curve — under 200ms, so it
 * never delays a click.
 *
 * ENTRANCE ONLY, DELIBERATELY NO `exit`.
 * An `<AnimatePresence>` wrapper is the obvious way to add a closing animation,
 * and it was rejected here. Presence keeps the panel mounted for the duration of
 * the exit tween, which leaves a screen full of focusable links in the tab order
 * while they fade out — exactly the keyboard trap this component's
 * `{open && …}` guard exists to prevent, documented at the top of this file.
 * An entrance that plays on open costs nothing; an exit that keeps dead links
 * focusable costs accessibility.
 *
 * Under `prefers-reduced-motion` the global stylesheet collapses transition
 * durations, and this entrance is a short non-essential flourish — the panel
 * still appears instantly and remains fully usable.
 */
const panelVariants = {
  hidden: { opacity: 0, y: -4, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

/**
 * ============================================================================
 * HEADER DISCLOSURE — "ALSO WORTH SEEING"
 * ============================================================================
 *
 * Carries the supporting pages that do not fit inline in the bar.
 *
 * WHY IT EXISTS
 * -------------
 * The desktop header used to show five links while the mobile drawer showed
 * ten. Four fully-built pages — Our Projects, Packages, Cost Estimator and
 * Quality Standards — were reachable on a phone and NOT on a desktop, which is
 * the wrong way round: a wide screen can afford strictly more navigation than a
 * narrow one, not less.
 *
 * WHY A DISCLOSURE AND NOT A WIDER BAR
 * ------------------------------------
 * All ten inline need ~990px of link width plus the logo, the CTA, both gutters
 * and the flex gaps — about 1420px, which pushes the bar past every 1366-class
 * laptop and leaves it a wall of words. Forcing them in also made the bar change
 * SHAPE at a breakpoint (all-inline above it, collapsed below), so a single page
 * looked like two different sites either side of an arbitrary width.
 *
 * One labelled disclosure, always, is better on both counts: the bar keeps the
 * same shape at every desktop size, and the four supporting pages are one click
 * away rather than zero.
 *
 * THE LABEL IS RESPONSIVE, THE PANEL HEADING IS NOT
 * -------------------------------------------------
 * The panel always heads itself "ALSO WORTH SEEING" — that is the wording the
 * drawer uses for the same four items, and it is what the label means.
 *
 * The TRIGGER is what has to flex, because it sits in a row that is already
 * full at 1024px. Measured there: logo 164 + six links at 0.875rem (492) + CTA
 * 164 + the gutters and gaps (96) = 918px, which leaves ~106px for the
 * trigger. "Also worth seeing" needs 134px at that size; "More" needs 70px.
 * So the trigger reads "More" below `xl` and "Also worth seeing" from `xl`,
 * where the row has 154px of slack and can afford the full phrase.
 *
 * `aria-label` pins the button's accessible name to the full phrase either way,
 * so a screen reader hears the same thing at every width — which is the one
 * thing that must not vary with layout.
 *
 * BEHAVIOUR
 *   - Real <button> with `aria-expanded` / `aria-controls`.
 *   - Closes on Escape, on outside click, and on ANY route change — not just
 *     on its own links. A disclosure left open while the visitor presses the
 *     browser's Back button would still be showing a panel for the page they
 *     just left, pinned to a header that has not moved.
 *   - Arrow-down opens and moves focus to the first item; the trigger keeps
 *     focus when the panel closes, so a keyboard user cannot lose their place.
 *   - The panel is UNMOUNTED when closed rather than faded out: an off-screen
 *     menu full of focusable links is a keyboard trap waiting to happen.
 */
export function HeaderMoreMenu({ items, className }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const panelId = useId();
  const { pathname } = useLocation();

  // Route change closes. The `previous` ref makes this strictly a *change*
  // detector: without it the effect also runs on mount, where pathname has not
  // "changed" yet, and the panel could never stay open.
  const previousPathname = useRef(pathname);
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    setOpen(false);
  }, [pathname]);

  // Escape closes.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Outside click closes. `pointerdown` rather than `click` so the panel is
  // already gone by the time a click lands on whatever is underneath it.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      // Wait for the panel to mount before moving focus into it.
      requestAnimationFrame(() => {
        panelRef.current?.querySelector('a')?.focus();
      });
    }
  };

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        /* The accessible name is pinned to the full phrase at every width.
           Without it the button would announce whichever span is visible, so
           its name would change with the layout — the one thing that must not
           happen. */
        aria-label="Also worth seeing"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          // Same metrics as a nav link so the trigger reads as one more
          // destination rather than a separate control sitting beside them.
          // `shrink-0` + `whitespace-nowrap` matter: the row is full at 1024px,
          // and without them flex shrinks the button below its content width
          // and the label wraps mid-word.
          'flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2.5',
          'font-sans text-[0.875rem] font-semibold tracking-tight xl:px-3 xl:text-[0.9375rem]',
          'transition-colors duration-200',
          open ? 'text-gold-light' : 'text-text-secondary hover:text-gold',
        )}
      >
        <span className="xl:hidden">More</span>
        <span className="hidden xl:inline">Also worth seeing</span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={2}
          className={cn(
            'size-3.5 shrink-0 transition-transform duration-300 ease-[var(--ease-architectural)] motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <m.div
          id={panelId}
          ref={panelRef}
          /* GLASS, not a flat navy slab.

             The panel sat directly on the header, so an opaque `bg-navy-2`
             rectangle read as a hole punched out of the chrome rather than
             something floating above it. `glass-panel` is the same treatment
             the mobile drawer and the consultation modal already use: a
             translucent navy surface with a gold hairline, and a backdrop blur
             gated behind @supports so a browser without `backdrop-filter`
             falls back to a solid, still-readable navy rather than a washed-out
             one. */
          className={cn(
            'glass-panel absolute right-0 top-full z-10 mt-2 w-[19rem] overflow-hidden rounded-sm',
            'border border-gold-medium shadow-header',
          )}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
        >
          <nav aria-label="More pages">
            {/* The same grouping heading the drawer uses, inside the panel this
                time. It tells a visitor who arrived straight from the drawer
                exactly what they are looking at. */}
            <p className="border-b border-white/10 px-4 pb-2.5 pt-3 font-sans text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-gold">
              Also worth seeing
            </p>
            <ul>
              {items.map((item) => (
                <li key={item.to} className="border-b border-white/8 last:border-b-0">
                  <NavLink
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'group flex min-h-14 items-center gap-3 px-4 py-2.5',
                        'transition-colors duration-200',
                        'motion-reduce:transition-none',
                        isActive ? 'bg-gold/10' : 'hover:bg-white/6 focus-visible:bg-white/6',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* An icon gives each destination a recognisable shape
                            instead of four identical rows of text. */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid size-8 shrink-0 place-items-center rounded-sm border transition-colors duration-200 motion-reduce:transition-none',
                            isActive
                              ? 'border-gold/45 bg-gold/12 text-gold-light'
                              : 'border-white/10 text-text-muted group-hover:border-gold/40 group-hover:text-gold',
                          )}
                        >
                          <NavIcon name={item.icon} />
                        </span>

                        {/* Label AND description.

                            The description used to be attached through
                            `aria-description`, which announces it to a screen
                            reader while showing a sighted visitor nothing — so
                            the one line explaining where each link goes was
                            invisible to most people. Rendering it is also better
                            accessibility: the same information now reaches
                            everyone instead of only screen-reader users. */}
                        <span className="min-w-0">
                          <span
                            className={cn(
                              'block font-sans text-[0.9375rem] font-semibold leading-tight transition-colors duration-200 motion-reduce:transition-none',
                              isActive
                                ? 'text-gold-light'
                                : 'text-text-primary group-hover:text-gold-light',
                            )}
                          >
                            {item.label}
                          </span>
                          <span className="mt-0.5 block font-sans text-fine leading-snug text-text-muted">
                            {item.description}
                          </span>
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </m.div>
      )}
    </div>
  );
}

export default HeaderMoreMenu;