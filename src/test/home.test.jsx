import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import { ConsultationModalProvider } from '../components/forms/ConsultationContext.jsx';
import { Layout } from '../components/layout/Layout.jsx';
import { nav, headerCta } from '../data/home.js';
import { ROUTES } from '../config/site.js';
import { company } from '../config/company.js';
import { SourceCopyPending } from '../components/common/SourceCopyPending.jsx';

/**
 * ============================================================================
 * HOMEPAGE STRUCTURE TESTS
 * ============================================================================
 *
 * The rebuild brief says the homepage must retain the reference site's exact
 * section order and content. That is a testable contract, so it is tested:
 * every supplied heading is asserted present, in document order.
 *
 * The pending-copy marker is asserted in its own right below — not on the live
 * page (where every field is now filled with drafted copy) but as a component,
 * so the fallback that stops a blank card shipping stays covered.
 */

function renderHome() {
  return render(
    <MemoryRouter>
      <ConsultationModalProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </ConsultationModalProvider>
    </MemoryRouter>,
  );
}

/** The topbar lives in the shared Layout, so this test mounts the real shell. */
function renderShell() {
  return render(
    <MemoryRouter>
      <ConsultationModalProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
          </Routes>
        </Layout>
      </ConsultationModalProvider>
    </MemoryRouter>,
  );
}

describe('Homepage — reference section order', () => {
  it('renders substantial content with exactly one h1', () => {
    const { container } = renderHome();
    expect(container.textContent.length).toBeGreaterThan(800);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('renders every supplied heading in document order', () => {
    renderHome();

    const order = [
      'Your Dream Home. Our Commitment.', //  3. Hero
      'Quality Materials', //  4. Highlights
      'Complete Solutions for Your Home', //  5. Services
      'Building Better Tomorrows.', //  6. About
      'Your Project, Step by Step', //  7. Process
      'Rich Details. Thoughtful Living.', //  8. Interiors
      // The inspiration gallery (9) is intentionally absent: its tiles are
      // generated concept artwork, not work VNR has done. It returns when
      // `gallery.isPlaceholder` is false.
      'Tell Us About Your Project.', //  9. Contact
    ];

    const text = document.body.textContent;
    let previousIndex = -1;
    for (const heading of order) {
      const index = text.indexOf(heading);
      expect(index, `"${heading}" should appear`).toBeGreaterThanOrEqual(0);
      expect(index, `"${heading}" should come after the previous section`).toBeGreaterThan(
        previousIndex,
      );
      previousIndex = index;
    }
  });

  it('keeps the promotional starting price and its disclaimer visible', () => {
    renderHome();

    // Must NOT be silently removed or altered — the brief is explicit.
    expect(screen.getByText(/construction starting price/i)).toBeInTheDocument();
    expect(screen.getByText(/₹1,799/)).toBeInTheDocument();
    expect(screen.getByText(/\/ sq\. ft\./)).toBeInTheDocument();

    // The disclaimer must be attached, not deferred to a footnote page.
    expect(
      screen.getByText(/final cost depends on the agreed scope/i),
    ).toBeInTheDocument();
  });

  it('presents the price as a STARTING price, never a quotation', () => {
    renderHome();
    const text = document.body.textContent;
    expect(text).toMatch(/starting price/i);
    expect(text).not.toMatch(/fixed price|guaranteed price|our rates/i);
  });

  it('renders all six services in the supplied order', () => {
    renderHome();
    const titles = [
      'Independent House Construction',
      'Complete Interior Solutions',
      'Modular Kitchens',
      'Elevation & Exterior Design',
      'Bathrooms & Fittings',
      'Lighting & Wardrobes',
    ];

    const text = document.body.textContent;
    let previous = -1;
    for (const title of titles) {
      const index = text.indexOf(title);
      expect(index, `${title} should appear`).toBeGreaterThanOrEqual(0);
      expect(index, `${title} should follow the previous service`).toBeGreaterThan(previous);
      previous = index;
    }
  });

  it('renders the four process steps in order', () => {
    renderHome();
    const steps = [
      'Share Your Vision',
      'Site Visit & Discussion',
      'Scope & Estimate',
      'Plan the Work',
    ];

    const text = document.body.textContent;
    let previous = -1;
    for (const step of steps) {
      const index = text.indexOf(step);
      expect(index, `${step} should appear`).toBeGreaterThanOrEqual(0);
      expect(index, `${step} should follow the previous step`).toBeGreaterThan(previous);
      previous = index;
    }
  });

  it('renders the four interior features', () => {
    renderHome();
    ['Modular Kitchens', 'Living Rooms', 'Bedrooms & Wardrobes', 'Lighting & Fittings'].forEach(
      (feature) => {
        expect(screen.getAllByText(feature).length).toBeGreaterThan(0);
      },
    );
  });

  it('renders the four supplied highlights', () => {
    renderHome();
    [
      ['Quality Materials', 'Thoughtful product selection'],
      ['Modern Designs', 'Style with functionality'],
      ['Construction & Interiors', 'One place to begin'],
      ['Visakhapatnam Service', 'Local project discussions'],
    ].forEach(([title, description]) => {
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText(description)).toBeInTheDocument();
    });
  });

  it('keeps the hero CTAs and their exact labels', () => {
    renderHome();
    expect(
      screen.getByRole('link', { name: /discuss your project/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /explore our services/i }),
    ).toBeInTheDocument();
  });

  it('shows the topbar service message, location and clickable phone', () => {
    renderShell();
    expect(screen.getByText(/premium home construction & interiors/i)).toBeInTheDocument();

    /* Read the location from the config rather than hard-coding it. The service
       area changed from Hyderabad, Telangana to Visakhapatnam, Andhra Pradesh
       on 2026-10-18, and this assertion silently broke on that change — which is
       exactly the failure mode sourcing it from `company` prevents.

       It also verifies the topbar and footer agree, because both render the same
       `company.serviceAreas` value. */
    const expected = company.serviceAreas.list.join(', ');
    expect(
      screen.getAllByText(new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')).length,
      `topbar and footer should both show "${expected}"`,
    ).toBeGreaterThan(0);

    const tel = document.querySelector('a[href="tel:+919030425656"]');
    expect(tel, 'phone must be a real tel: link').not.toBeNull();
    expect(tel.textContent).toContain('9030425656');
  });

  it('publishes no development visuals on the homepage', () => {
    renderHome();

    /* Previously this asserted the gallery WAS on the page and that every tile
       carried a "Development visual" alt plus a visible disclaimer.

       The behaviour has deliberately changed: placeholder artwork is no longer
       published on the homepage at all, because a new business showing six
       generated interiors as inspiration undercuts its own credibility more than
       the section adds.

       The guarantee is therefore stronger and simpler — assert the visuals are
       absent rather than merely labelled. This still fails if the gallery is
       reintroduced without real photography. */
    expect(
      screen.queryByText(/not vnr project photography/i),
    ).not.toBeInTheDocument();

    /* Scoped to the GALLERY specifically, not to every "Development visual" alt.

       About still shows a floor-plan graphic and Interiors still shows a promo
       visual; both are honestly labelled illustrations of a process, not
       claimed project photographs, and both are legitimate. What must not
       appear is gallery project imagery, so that is what is asserted — by
       source filename, which is unambiguous. */
    const galleryImages = [...document.querySelectorAll('img')].filter((i) =>
      /gallery-0\d\.svg/.test(i.getAttribute('src') || ''),
    );
    expect(galleryImages).toHaveLength(0);

    // The supplied hero photograph — the one real image the homepage owns —
    // must still be present.
    const hero = [...document.querySelectorAll('img')].find((i) =>
      (i.getAttribute('src') || '').includes('Hero.png'),
    );
    expect(hero, 'the supplied hero photograph must still render').toBeTruthy();
  });

  it('renders the drafted copy instead of the source-copy placeholders', () => {
    renderHome();

    // The original site copy was never supplied. Rather than leave eleven
    // "awaiting the original wording" notices on the page, neutral factual
    // copy was written to describe only what each heading already implies, and
    // every such field is tagged `copyStatus: 'draft'` in src/data/home.js.
    expect(screen.queryAllByText(/awaiting the original wording/i)).toHaveLength(0);

    // Spot-check one description from each drafted section.
    expect(
      screen.getByText(/ground-up construction of independent houses/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/tell us what the home needs to do/i)).toBeInTheDocument();
    expect(screen.getByText(/one team for construction and interiors/i)).toBeInTheDocument();
  });

  it('still degrades visibly if a copy field is ever emptied', () => {
    // The fallback is not dead code: it is what stops a blank card reaching
    // production if someone nulls a description. Asserted directly on the
    // component, because on the live page the fields are all populated.
    render(<SourceCopyPending label="Service description" />);
    expect(screen.getByText(/awaiting the original wording/i)).toBeInTheDocument();
  });
});

describe('Contact form', () => {
  it('shows the five supplied fields', () => {
    renderHome();

    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/service required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/project location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/project details/i)).toBeInTheDocument();
  });

  it('rejects an empty submit with visible, announced errors', async () => {
    const user = userEvent.setup();
    renderHome();

    await user.click(screen.getByRole('button', { name: /request a callback/i }));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/choose the service you need/i)).toBeInTheDocument();
  });

  it('validates the phone for Indian mobile numbers', async () => {
    const user = userEvent.setup();
    renderHome();

    await user.type(screen.getByLabelText(/your name/i), 'Anita Rao');
    await user.type(screen.getByLabelText(/phone number/i), '12345');
    await user.selectOptions(screen.getByLabelText(/service required/i), 'Modular Kitchens');
    await user.type(screen.getByLabelText(/project location/i), 'MVP Colony');
    await user.click(screen.getByRole('button', { name: /request a callback/i }));

    expect(
      await screen.findByText(/valid 10-digit indian mobile number/i),
    ).toBeInTheDocument();
  });

  it('never claims an enquiry was stored when nothing was sent', async () => {
    const user = userEvent.setup();
    renderHome();

    await user.type(screen.getByLabelText(/your name/i), 'Anita Rao');
    await user.type(screen.getByLabelText(/phone number/i), '9876543210');
    await user.selectOptions(screen.getByLabelText(/service required/i), 'Modular Kitchens');
    await user.type(screen.getByLabelText(/project location/i), 'MVP Colony');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /request a callback/i }));

    await screen.findByText(/one last step/i, {}, { timeout: 4000 });
    expect(document.body.textContent).not.toMatch(/enquiry received/i);
  });
});

describe('Navigation config', () => {
  it('exposes the five reference nav items and the consultation CTA', () => {
    expect(nav.map((n) => n.label)).toEqual([
      'Services',
      'About VNR',
      'Our Process',
      'Interiors',
      'Contact',
    ]);
    expect(headerCta).toEqual({ to: ROUTES.contact, label: 'Book a Consultation' });
  });

  it('points every nav item at a real route', () => {
    const valid = new Set(Object.values(ROUTES));
    nav.forEach((item) => {
      expect(valid.has(item.to), `${item.label} -> ${item.to}`).toBe(true);
    });
  });

  it('uses the confirmed phone and service area', () => {
    expect(company.phone.dial).toBe('+919030425656');
    expect(company.phone.needsConfirmation).toBe(false);
    expect(company.serviceAreas.list).toEqual(['Visakhapatnam', 'Andhra Pradesh']);
  });
});