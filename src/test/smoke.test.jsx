import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  HomePage,
  Services,
  About,
  ProcessPage,
  InteriorsPage,
  Contact,
  NotFoundPage,
} from '../pages-registry.js';
import { ConsultationModalProvider } from '../components/forms/ConsultationContext.jsx';

/**
 * ============================================================================
 * RENDER SMOKE TESTS
 * ============================================================================
 *
 * These exist because a single undefined property in a card previously blanked
 * the ENTIRE site — React unmounted the tree, #root stayed empty, and the only
 * symptom in a browser was a white page. A render test catches that instantly
 * and names the component.
 *
 * Every page renders inside the same provider stack the real app uses, so a
 * component reaching for useConsultation() outside its provider fails here
 * rather than in production.
 */

function renderPage(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ConsultationModalProvider>
        <Routes>
          <Route path="*" element={ui} />
        </Routes>
      </ConsultationModalProvider>
    </MemoryRouter>,
  );
}

const PAGES = [
  ['HomePage', <HomePage key="h" />],
  ['Services', <Services key="s" />],
  ['About', <About key="a" />],
  ['ProcessPage', <ProcessPage key="p" />],
  ['InteriorsPage', <InteriorsPage key="i" />],
  ['Contact', <Contact key="c" />],
  ['NotFoundPage', <NotFoundPage key="n" />, 200],
];

describe('every page renders without crashing', () => {
  it.each(PAGES)('%s has exactly one h1 and substantial content', (_name, element, min = 300) => {
    const { container } = renderPage(element);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(container.textContent.length).toBeGreaterThan(min);
  });
});

describe('Home renders without crashing', () => {
  it('renders every homepage section that has something real to show', () => {
    const { container } = renderPage(<HomePage />);
    const text = container.textContent;

    [
      // 1-2 are in Layout, the last is the footer.
      'Your Dream Home. Our Commitment.', // 3 Hero
      'Quality Materials', // 4 Highlights
      'Complete Solutions for Your Home', // 5 Services
      'Building Better Tomorrows.', // 6 About
      'Your Project, Step by Step', // 7 Process
      'Rich Details. Thoughtful Living.', // 8 Interiors
      'Tell Us About Your Project.', // 9 Contact
    ].forEach((heading) => {
      expect(text, heading).toContain(heading);
    });

    /* The inspiration gallery used to be asserted here. It is deliberately no
       longer rendered: its six tiles are generated concept artwork, not anything
       VNR built, and publishing them on the homepage of a new business costs
       more credibility than the section adds. It returns automatically once
       `gallery.items` holds real photography and `isPlaceholder` is false. */
    expect(text).not.toContain('Imagine the Possibilities');
  });

  it('publishes no fabricated statistics', () => {
    const { container } = renderPage(<HomePage />);
    const text = container.textContent;

    // Patterns that would indicate invented "500+ projects" style claims.
    expect(text).not.toMatch(/\d+\+\s*(projects|homes|buildings|clients)/i);
    expect(text).not.toMatch(/\d+\s*years of experience/i);
    expect(text).not.toMatch(/\d+(\.\d+)?%\s*(on time|happy|satisfaction)/i);
  });

  it('does not present development visuals as completed projects', () => {
    const { container } = renderPage(<HomePage />);
    const text = container.textContent;

    /* This used to assert that the gallery was present AND carried a
       "not VNR project photography" notice — i.e. that fake visuals were at
       least labelled.

       The guarantee is now stronger: the placeholder visuals are not published
       on the homepage at all, so there is nothing to misread. Asserting the
       absence of the notice as well proves the gallery really was removed
       rather than silently relabelled. */
    expect(text).not.toMatch(/not vnr project photography/i);

    /* No gallery project imagery reaches the page under any label. About and
       Interiors keep their own honestly-labelled illustrative graphics, which
       are process illustrations rather than claimed completed work. */
    const galleryImages = [...container.querySelectorAll('img')].filter((i) =>
      /gallery-0\d\.svg/.test(i.getAttribute('src') || ''),
    );
    expect(galleryImages).toHaveLength(0);
  });
});