import { cn } from '../../utils/cn.js';

/**
 * Section wrapper — owns the vertical rhythm and the surface treatment.
 *
 * TONES are now the navy family, since this is a dark-luxury site:
 *   navy        #030A12  main ground
 *   navy2       #071727  raised surface
 *   navy3       #102A3D  cards
 *   navyGradient          gradient ground for the highlights strip
 *   blackBlue   #02070D  deepest — used behind the footer/topbar
 *
 * Spacing is mobile-first: 16-unit vertical rhythm on a 320px phone still
 * breathes, opening up to 24/32 once there is room.
 */
export function Section({
  as: Tag = 'section',
  tone = 'navy',
  spacing = 'default',
  id,
  className,
  style,
  children,
  ...rest
}) {
  const tones = {
    navy: 'bg-navy text-text-secondary',
    navy2: 'bg-navy-2 text-text-secondary',
    navy3: 'bg-navy-3 text-text-secondary',
    blackBlue: 'bg-black-blue text-text-secondary',
    navyGradient: 'bg-gradient-to-b from-navy-2 via-navy to-navy text-text-secondary',
    ivory: 'bg-ivory text-navy on-light',
    white: 'bg-white text-navy on-light',
    mist: 'bg-ivory text-navy on-light',
  };

  /**
   * The section's own surface colour, published as a custom property.
   *
   * Anything that has to BLEND INTO the section rather than sit on it — an edge
   * fade mask, a gradient that should be invisible where it meets the page —
   * cannot use a hard-coded literal, because the same component is used on
   * navy, ivory and white grounds and a literal is only ever right on one of
   * them. `Section` already knows the answer, so it publishes it and the child
   * reads it.
   *
   * This replaced a `brand-mist` (#102A3D) fade on the Projects filter tabs,
   * which painted a dark navy gradient over an ivory page at both ends of the
   * scroll strip.
   */
  const surfaces = {
    navy: 'var(--color-navy)',
    navy2: 'var(--color-navy-2)',
    navy3: 'var(--color-navy-3)',
    blackBlue: 'var(--color-black-blue)',
    navyGradient: 'var(--color-navy)',
    ivory: 'var(--color-ivory)',
    white: 'var(--color-white)',
    mist: 'var(--color-ivory)',
  };

  const spacings = {
    none: '',
    tight: 'py-12 sm:py-16 lg:py-20',
    default: 'py-16 sm:py-20 lg:py-28',
    loose: 'py-20 sm:py-28 lg:py-32',
  };

  return (
    <Tag
      id={id}
      className={cn(tones[tone], spacings[spacing], className)}
      /* `style` is destructured out of `rest` rather than merged here, because
         `{...rest}` lands AFTER `style` — spreading it back in would overwrite
         the token with the caller's object and silently drop it. Merging in this
         position keeps a caller-supplied style working alongside the surface
         token instead of fighting it. */
      style={{ '--section-surface': surfaces[tone], ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Section;