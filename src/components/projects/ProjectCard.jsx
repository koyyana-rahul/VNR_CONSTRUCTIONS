import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SmartImage } from '../common/SmartImage.jsx';
import { PhotoPending } from '../common/PhotoPending.jsx';
import { StatusBadge } from '../common/DataNotice.jsx';
import { SurfaceCard } from '../common/SurfaceCard.jsx';
import { getCategoryLabel, getStatusMeta } from '../../data/projects.js';
import { formatLocation } from '../../utils/format.js';

/**
 * Project card.
 *
 * Whole card is one link. On mobile the card is full-width so the tap target
 * is generous; on desktop `md:flex-row` produces a wide landscape card.
 *
 * MEDIA
 * -----
 * A verified project renders its own photograph. An unverified record has none
 * — it renders <PhotoPending>, which states plainly that the photography has
 * not been supplied. Both occupy the same 16/10 box, so the grid never shifts
 * when real photographs replace the plates.
 *
 * Location line handles missing data gracefully — an unverified location
 * simply renders no location row rather than an empty or invented one.
 */
export function ProjectCard({ project }) {
  const status = getStatusMeta(project.status);
  const location = formatLocation(project.location.city, project.location.area);
  const category = getCategoryLabel(project.category);
  const cover = project.images?.[0];

  /* `flex flex-col` on the card below is load-bearing, not tidiness.

     The body carries `flex-1` on the summary paragraph so it absorbs the
     leftover height and pushes "View project" to the bottom edge of the card.
     That does nothing unless the CARD ITSELF is a flex column — as a plain
     block, `flex-1` was inert and every card's CTA sat directly under its own
     summary. Grid rows stretch cards to a common height, so the cards looked
     equal while their CTAs floated at different heights whenever summaries
     differed in length.

     With `flex flex-col` the row's cards stay equal height AND their CTAs land
     on one shared baseline. `h-full` is retained because the card is also
     rendered outside a grid, by the related-projects rails.

     No `tone` is passed, so the card takes SurfaceCard's `glass` default — the
     same translucent navy panel with a gold-subtle border that the Home and
     Services cards use. It was an ivory card on an ivory page. */
  /* `relative` ON THE CARD ROOT IS LOAD-BEARING — a real, user-facing bug.

     The stretched-link `<span className="absolute inset-0">` sits on the title
     link near the bottom of the card. An absolutely positioned element resolves
     against its nearest POSITIONED ancestor, and the chain above that span is
     entirely static: the body div, this card, the `<li>`, the grid. So with no
     `relative` here the span escaped the card and anchored to some distant
     ancestor, painting a full-width invisible overlay across the page.

     Measured with `elementFromPoint` at the centre of the "Independent Home"
     filter tab: the topmost element was `SPAN.absolute inset-0`, not the button.
     Every click on the filter row landed on that overlay, which does nothing —
     so the portfolio filters could not be operated with a mouse at all. The
     buttons still looked correct and the tablist still responded to arrow keys,
     which is why it survived visual review.

     `relative` here scopes the span to its own card, which is what the older
     comment on this component always claimed it did.

     Kept on the media wrapper below as well: the status badges are positioned
     against it, and removing it would move them. */
  return (
    <SurfaceCard
      pad="none"
      interactive
      className="group relative flex h-full flex-col overflow-hidden"
    >
      <div className="relative">
        {cover ? (
          <SmartImage
            src={cover.src}
            alt={cover.alt ?? `${project.title} — project photograph`}
            ratio="16/10"
            sizes="(min-width: 1280px) 24rem, (min-width: 1024px) 32rem, (min-width: 640px) 45vw, 92vw"
            imgClassName="transition-transform duration-500 ease-[var(--ease-architectural)] group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        ) : (
          <PhotoPending
            ratio="16/10"
            caption={category}
            title="Awaiting site photography"
            label="Photography pending"
          />
        )}

        {/* Status pill, top-left over the media box.

            The badge tone follows whatever actually fills that box. A real
            photograph is dark, so the normal dark-surface pill is correct. With
            no photograph the box holds the ivory `PhotoPending` plate, and the
            dark pill measured at roughly 1.2:1 against it — effectively
            invisible — so both badges switch to the `plate` tone.

            `cover` is the single source of truth for which of the two it is. */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <StatusBadge
            label={status.label}
            tone={cover
              ? (status.tone === 'gold' ? 'gold' : 'neutral')
              : 'plate'}
          />
          {!project.verified && (
            <StatusBadge label="Illustrative" tone={cover ? 'neutral' : 'plate'} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-display text-label font-bold uppercase tracking-[0.14em] text-brand-gold-muted">
          {category}
        </p>

        <h3 className="mt-2.5 font-display text-h4 font-bold text-strong">
          <Link
            to={`/projects/${project.slug}`}
            className="rounded-sm transition-colors duration-200 hover:text-brand-gold-muted"
          >
            {project.title}
            <span className="absolute inset-0" aria-hidden="true" />
          </Link>
        </h3>

        {location && (
          <p className="mt-2.5 flex items-center gap-1.5 text-fine text-text-muted">
            <MapPin className="size-3.5 shrink-0 text-brand-gold-muted" aria-hidden="true" />
            {location}
          </p>
        )}

        <p className="mt-3 flex-1 text-fine leading-relaxed text-text">
          {project.summary}
        </p>

        <span
          aria-hidden="true"
          className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-brand-gold-muted"
        >
          View project
          <ArrowUpRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            strokeWidth={2}
          />
        </span>
      </div>
    </SurfaceCard>
  );
}

export default ProjectCard;