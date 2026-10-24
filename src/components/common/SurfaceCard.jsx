import { cn } from '../../utils/cn.js';

/**
 * ============================================================================
 * SURFACE CARD — the one card the supporting pages are built from
 * ============================================================================
 *
 * Packages, Projects, Quality Standards, the Project detail page and the cost
 * estimator all need a bordered panel on an ivory or navy ground. Each had
 * written its own, and they drifted:
 *
 *     Packages scope card      p-6 sm:p-7   bg-brand-white
 *     Quality trade card       p-6           bg-brand-white
 *     Quality inner panel      p-6           bg-surface-warm
 *     Projects skeleton        (none)        bg-brand-white
 *     ProjectCard              p-5 sm:p-6    bg-brand-white
 *     Packages service link    p-5           bg-surface-warm
 *     Estimator fieldsets ×3   p-5 sm:p-7    bg-brand-white
 *     Estimator result         (own header)  bg-surface-warm
 *
 * Eight components, four different paddings, and two near-identical ivory
 * surfaces (`#F8F7F2` and `#FBF9F3`, 3/255 apart) swapped with no rule at all.
 * Any future card would be a ninth opinion.
 *
 * This component is that decision, made once.
 *
 * TONES
 * ------
 * `glass` is the dark-surface treatment and it is the one that matters here.
 *
 * The reference pages — Home, Services, About, Contact — are built entirely on
 * the navy family, and the card they all use is `.glass-card`: a translucent
 * navy panel with a restrained gold-subtle border. Projects, Packages, the
 * estimator and Quality were the only pages on the site rendering their cards
 * as light ivory, which is what made them read as a bolted-on set rather than
 * part of the same website.
 *
 * `glass` reproduces that reference treatment from the same tokens, so those
 * four pages no longer need their own card styling:
 *
 *     border  var(--color-gold-subtle)   <- the reference .glass-card border
 *     bg      var(--color-glass-card)     <- the SAME token .glass-card uses
 *     shadow  --shadow-card
 *
 * `bg-glass-card` resolves to `--color-glass-card` (rgb(13 32 48 / 82%)). This
 * tone previously used `bg-brand-mist/70`, which is rgb(16 42 61 / 70%) — a
 * different colour at a different alpha. Two definitions of "a glass card" were
 * rendering as visibly different shades side by side on Projects and Packages.
 *
 * The reference `.glass-card` also sets `backdrop-filter: blur(10px)`. It is
 * deliberately NOT reproduced here: that blur exists to soften the hero
 * photograph showing through a card that sits ON the image. A card on a solid
 * `navy2` section has nothing behind it to blur, so it would cost a compositor
 * layer per card and change nothing on screen. The Home and Services cards keep
 * their blur, because they do have a photograph behind them.
 *
 * `ivory` / `warm` are retained for the light surfaces that genuinely remain:
 * the shared `PageHero` band and any page that is intentionally paper-toned.
 */
export function SurfaceCard({
  as: Tag = 'div',
  tone = 'glass',
  pad = 'md',
  interactive = false,
  className,
  children,
  ...rest
}) {
  const tones = {
    ivory: 'border-line bg-brand-white',
    warm: 'border-line bg-surface-warm',
    glass: 'border-gold-subtle bg-glass-card shadow-card',
    navy: 'border-line bg-brand-deep',
  };

  const pads = {
    none: '',
    md: 'p-5 sm:p-6',
    lg: 'p-5 sm:p-7',
  };

  return (
    <Tag
      className={cn(
        'rounded-sm border',
        tones[tone],
        pads[pad],
        interactive &&
          'transition-[border-color,transform,box-shadow] duration-300 ease-[var(--ease-architectural)] hover:-translate-y-[3px] hover:border-gold-medium hover:shadow-card focus-within:-translate-y-[3px] focus-within:border-gold-medium motion-reduce:transform-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * A definition-list pair inside a SurfaceCard — "Best for", "Programme",
 * or any label/value row.
 *
 * `text-strong` rather than a literal: `text-brand-black` is the near-black
 * NAVY (#030A12), which is correct on an ivory card and completely invisible on
 * the dark `glass` cards. `text-strong` resolves through `--color-text-strong`,
 * which `.on-light` re-points for light surfaces and which stays ivory on dark,
 * so one string is correct on either ground.
 */
export function CardMeta({ label, children, className }) {
  return (
    <div className={className}>
      <dt className="font-display text-[0.8125rem] font-bold text-strong">{label}</dt>
      <dd className="mt-1 text-fine leading-relaxed text-text">{children}</dd>
    </div>
  );
}

export default SurfaceCard;