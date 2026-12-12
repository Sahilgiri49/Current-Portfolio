import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/motion/gsap';
import { sanitizeUrl } from '../../lib/validation/schemas';
import { clamp, pad2, pose, toTransform, type Pose } from './tiltStackMath';

export { clamp, pad2, pose, toTransform, type Pose };

export type TiltStackCard = {
  id?: string;
  title: string;
  /** Subtitle directly below title, e.g. organization and location. */
  subtitle?: string;
  /** Small line above/opposite the index, e.g. "Technical Experience · Internship". */
  kicker?: string;
  description?: string;
  /** Optional structured bullet points for role responsibilities. */
  bullets?: string[];
  image: string;
  /** CSS object-position value for framing the card photo cleanly. */
  imagePosition?: string;
  alt?: string;
  /** Short text tags under the copy (used if renderExtra is not provided). */
  tags?: string[];
  /** Custom slot rendered beneath the description/bullets (e.g. monochrome BrandIcon row). */
  renderExtra?: React.ReactNode;
  /** Primary right-side figure/label, e.g. "Current" or "Mar – May 2025". */
  price?: string;
  /** Secondary monospace metadata beneath price. */
  priceNote?: string;
  /** Optional CTA label. */
  cta?: string;
  /** Optional link href for CTA. */
  href?: string;
  /** Tint for the accent dot and button. Defaults to portfolio sage (#A8BBA8). */
  accent?: string;
};

export type TiltStackScrollProps = {
  cards: TiltStackCard[];
  eyebrow?: string;
  eyebrowIndex?: string;
  heading?: string;
  headingId?: string;
  subheading?: string;
  /** Height of the sticky stage; the section scrolls one stage per card. */
  height?: string;
  /** Settle on the nearest card when scrolling stops. */
  snap?: boolean;
  className?: string;
};

const DISPLAY_FONT = "'Space Grotesk', system-ui, sans-serif";
const BODY_FONT = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
const MONO_FONT = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";

const CSS =
  '.tss-track{position:relative;width:100%}' +
  '.tss-stage{position:sticky;top:0;display:flex;flex-direction:column;overflow:hidden;background:#101112;color:#E8E8E3;box-sizing:border-box;padding:clamp(80px,10.5vh,104px) clamp(20px,3vw,32px) clamp(24px,4vh,42px)}' +
  '.tss-head{position:relative;z-index:5;width:100%;max-width:1280px;margin:0 auto clamp(16px,2.5vh,26px);display:flex;align-items:flex-end;justify-content:space-between;gap:20px}' +
  '.tss-eyebrow-row{display:flex;align-items:baseline;gap:10px;margin:0 0 10px}' +
  '.tss-eyebrow-idx{font:500 12px/1 ' +
  MONO_FONT +
  ';letter-spacing:.12em;text-transform:uppercase;color:#A8BBA8}' +
  '.tss-eyebrow{font:500 12px/1 ' +
  MONO_FONT +
  ';letter-spacing:.14em;text-transform:uppercase;color:#92979F;margin:0}' +
  '.tss-h{font:600 clamp(28px,4.2vw,52px)/1.02 ' +
  DISPLAY_FONT +
  ';letter-spacing:-.025em;color:#E8E8E3;margin:0}' +
  '.tss-h span{display:inline-block}' +
  '.tss-sub{font:400 14px/1.55 ' +
  BODY_FONT +
  ';color:#92979F;margin:10px 0 0;max-width:54ch}' +
  '.tss-count{flex:none;font:500 12px/1 ' +
  MONO_FONT +
  ';letter-spacing:.12em;color:#92979F;display:flex;align-items:center;gap:12px;padding-bottom:4px}' +
  '.tss-count b{font-weight:500;color:#E8E8E3;font-size:20px;letter-spacing:0}' +
  '.tss-rail{width:92px;height:2px;border-radius:1px;background:#2C3035;overflow:hidden}' +
  '.tss-rail i{display:block;height:100%;width:100%;background:#A8BBA8;transform-origin:0 50%;transform:scaleX(0)}' +
  '.tss-deck{position:relative;flex:1;width:100%;max-width:1280px;margin:clamp(10px,2vh,22px) auto 0;min-height:0}' +
  '.tss-card{position:absolute;inset:0;border-radius:20px;overflow:hidden;transform-origin:50% 0;will-change:transform;backface-visibility:hidden;background:#191B1E;color:#E8E8E3;' +
  'box-shadow:0 1px 0 rgba(232,232,227,.10) inset,0 0 0 1px rgba(44,48,53,.92),0 48px 86px -36px rgba(0,0,0,.78),0 18px 36px -18px rgba(0,0,0,.62)}' +
  '.tss-card>img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block;transform:scale(1.04);filter:saturate(.82) contrast(1.04)}' +
  '.tss-card-fallback{position:absolute;inset:0;background:radial-gradient(circle at 75% 25%,rgba(168,187,168,.14),transparent 52%),linear-gradient(135deg,#191B1E 0%,#101112 100%)}' +
  '.tss-card::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(92deg,rgba(12,13,15,.94) 0%,rgba(12,13,15,.82) 44%,rgba(12,13,15,.34) 78%,rgba(12,13,15,.22) 100%),linear-gradient(0deg,rgba(12,13,15,.90) 0%,rgba(12,13,15,.46) 46%,rgba(12,13,15,.28) 100%)}' +
  '.tss-shade{position:absolute;inset:0;z-index:4;background:#08090B;opacity:0;pointer-events:none}' +
  '.tss-body{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(22px,3vw,40px)}' +
  '.tss-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}' +
  '.tss-num{font:500 clamp(44px,6.4vw,84px)/.82 ' +
  DISPLAY_FONT +
  ';letter-spacing:-.04em;color:rgba(232,232,227,.88);font-feature-settings:"lnum"}' +
  '.tss-kick{font:500 11px/1.2 ' +
  MONO_FONT +
  ';letter-spacing:.14em;text-transform:uppercase;padding:8px 12px;border-radius:4px;color:#E8E8E3;background:rgba(16,17,18,.68);border:1px solid rgba(232,232,227,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);white-space:nowrap}' +
  '.tss-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:28px}' +
  '.tss-copy{max-width:650px;min-width:0}' +
  '.tss-title{font:600 clamp(26px,3.6vw,46px)/1.04 ' +
  DISPLAY_FONT +
  ';letter-spacing:-.025em;color:#E8E8E3;margin:0 0 8px}' +
  '.tss-subtitle{font:500 clamp(13px,1.2vw,15px)/1.4 ' +
  BODY_FONT +
  ';color:#A8BBA8;margin:0 0 14px}' +
  '.tss-desc{font:400 clamp(14px,1.2vw,15px)/1.58 ' +
  BODY_FONT +
  ';color:rgba(232,232,227,.82);margin:0 0 16px}' +
  '.tss-bullets{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}' +
  '.tss-bullets li{display:flex;gap:10px;align-items:flex-start;font:400 clamp(13px,1.1vw,14.5px)/1.52 ' +
  BODY_FONT +
  ';color:rgba(232,232,227,.86)}' +
  '.tss-bullet-dash{font:500 12px/1.5 ' +
  MONO_FONT +
  ';color:#A8BBA8;flex:none;margin-top:1px}' +
  '.tss-extra{margin-top:16px;padding-top:14px;border-top:1px solid rgba(232,232,227,.12)}' +
  '.tss-tags{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0;padding:0;list-style:none}' +
  '.tss-tags li{display:flex;align-items:center;gap:7px;font:500 12px/1 ' +
  MONO_FONT +
  ';padding:7px 10px;border-radius:4px;color:#E8E8E3;background:rgba(16,17,18,.56);border:1px solid rgba(232,232,227,.14)}' +
  '.tss-tags li::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--tss-accent)}' +
  '.tss-buy{flex:none;text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:14px}' +
  '.tss-price{font:600 clamp(20px,2.3vw,30px)/1.08 ' +
  DISPLAY_FONT +
  ';letter-spacing:-.02em;color:#E8E8E3}' +
  '.tss-note{display:block;font:500 11px/1.3 ' +
  MONO_FONT +
  ';letter-spacing:.12em;text-transform:uppercase;color:#92979F;margin-top:6px}' +
  '.tss-cta{display:inline-flex;align-items:center;gap:9px;font:500 13px/1 ' +
  BODY_FONT +
  ';color:#101112;background:var(--tss-accent);padding:11px 16px;border-radius:4px;text-decoration:none;border:0;cursor:pointer;white-space:nowrap;' +
  'transition:transform .3s cubic-bezier(.34,1.56,.64,1),background-color .2s ease}' +
  '.tss-cta:hover{transform:translateY(-2px);background:#E8E8E3}' +
  '.tss-cta:active{transform:scale(.98)}' +
  '.tss-cta:focus-visible{outline:2px solid #A8BBA8;outline-offset:3px}' +
  '.tss-cta svg{transition:transform .3s cubic-bezier(.34,1.56,.64,1)}' +
  '.tss-cta:hover svg{transform:translateX(3px)}' +
  '@media (max-width:768px){' +
  '.tss-stage{padding:76px 16px 20px}' +
  '.tss-head{flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:14px}' +
  '.tss-sub{display:none}' +
  '.tss-card{border-radius:16px}' +
  '.tss-card::before{background:linear-gradient(0deg,rgba(12,13,15,.96) 0%,rgba(12,13,15,.84) 58%,rgba(12,13,15,.36) 100%)}' +
  '.tss-body{padding:20px}' +
  '.tss-top{flex-wrap:wrap;gap:8px}' +
  '.tss-kick{font-size:10px;padding:6px 9px;white-space:normal}' +
  '.tss-bottom{flex-direction:column;align-items:flex-start;gap:14px}' +
  '.tss-bullets{gap:6px}' +
  '.tss-bullets li:nth-child(n+3){display:none}' +
  '.tss-bullets li{font-size:13px;line-height:1.45}' +
  '.tss-extra{margin-top:10px;padding-top:10px}' +
  '.tss-buy{text-align:left;align-items:flex-start;flex-direction:row;flex-wrap:wrap;justify-content:space-between;width:100%;gap:10px}' +
  '.tss-price{font-size:18px}' +
  '.tss-note{margin-top:4px}' +
  '.tss-cta{padding:9px 13px;font-size:12px}' +
  '}' +
  '@media (prefers-reduced-motion:reduce){.tss-cta,.tss-cta svg{transition:none}}';

export default function TiltStackScroll({
  cards,
  eyebrow = 'Career & Leadership',
  eyebrowIndex,
  heading = 'Experience',
  headingId,
  subheading,
  height = '100svh',
  snap = true,
  className = '',
}: TiltStackScrollProps) {
  const track = useRef<HTMLDivElement | null>(null);
  const els = useRef<(HTMLElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[]>([]);
  const count = useRef<HTMLElement | null>(null);
  const rail = useRef<HTMLElement | null>(null);
  const headWords = useRef<HTMLHeadingElement | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const n = cards.length;

  useEffect(() => {
    if (!track.current || n === 0) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    let last = -1;
    let p = 0;

    const paint = () => {
      for (let i = 0; i < n; i++) {
        const el = els.current[i];
        if (!el) continue;
        const q = pose(p, i, reduced);
        el.style.transform = toTransform(q);
        el.style.opacity = String(q.opacity);
        const sh = shades.current[i];
        if (sh) sh.style.opacity = String(q.shade);
      }
      const idx = clamp(Math.round(p), 0, Math.max(n - 1, 0));
      if (idx !== last && count.current) {
        last = idx;
        count.current.textContent = pad2(idx + 1);
      }
      if (rail.current) {
        const progress = n > 1 ? clamp(p / (n - 1), 0, 1) : 1;
        rail.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        p = self.progress * Math.max(n - 1, 0);
        paint();
      },
      snap:
        snap && !reduced && n > 1
          ? {
              snapTo: 1 / (n - 1),
              duration: { min: 0.25, max: 0.65 },
              delay: 0.08,
              ease: 'power2.inOut',
            }
          : undefined,
    });
    paint();

    // Subtle heading rise when scrolling into the section; never blocks card 0 visibility
    const ctx = gsap.context(() => {
      if (reduced || !headWords.current) return;
      const words = headWords.current.querySelectorAll('.tss-w');
      if (words.length > 0) {
        gsap.from(words, {
          yPercent: 105,
          opacity: 0,
          rotate: 3,
          duration: 0.85,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: track.current,
            start: 'top 80%',
            once: true,
          },
        });
      }
    }, track);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      paint();
    });

    const onReducedChange = () => {
      reduced = mq.matches;
      paint();
    };
    mq.addEventListener('change', onReducedChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      mq.removeEventListener('change', onReducedChange);
      trigger.kill();
      ctx.revert();
    };
  }, [n, snap]);

  return (
    <div
      ref={track}
      data-testid="experience-tilt-track"
      className={`tss-track ${className}`}
      style={{ height: `calc(${height} * ${Math.max(n, 1)})` }}
    >
      <style>{CSS}</style>
      <div
        className="tss-stage"
        style={{ height }}
        role="region"
        aria-roledescription="carousel"
        aria-label={heading}
      >
        <header className="tss-head">
          <div>
            <div className="tss-eyebrow-row">
              {eyebrowIndex && <span className="tss-eyebrow-idx">{eyebrowIndex}</span>}
              <p className="tss-eyebrow">{eyebrow}</p>
            </div>
            <h2 id={headingId} className="tss-h" ref={headWords}>
              {heading.split(' ').map((w, i) => (
                <span key={`${w}-${i}`} style={{ overflow: 'hidden', paddingBottom: 4 }}>
                  <span className="tss-w">{w}</span>
                  {'\u00a0'}
                </span>
              ))}
            </h2>
            {subheading && <p className="tss-sub">{subheading}</p>}
          </div>
          <div className="tss-count" aria-live="polite">
            <b ref={count} data-testid="experience-card-counter">
              01
            </b>
            <span>/ {pad2(n)}</span>
            <span className="tss-rail" aria-hidden="true">
              <i ref={rail} />
            </span>
          </div>
        </header>

        <div className="tss-deck">
          {cards.map((c, i) => {
            const safeImg = sanitizeUrl(c.image ?? '');
            const safeHref = c.href ? sanitizeUrl(c.href) : '';
            const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
            const imgFailed = failedImages[i];

            return (
              <article
                key={c.id ?? `${c.title}-${i}`}
                data-testid={`experience-card-${i}`}
                className="tss-card"
                ref={(el) => {
                  els.current[i] = el;
                }}
                style={{
                  zIndex: i + 1,
                  ['--tss-accent' as string]: c.accent ?? '#A8BBA8',
                }}
                aria-roledescription="slide"
                aria-label={`${pad2(i + 1)} of ${pad2(n)}: ${c.title}`}
              >
                {safeImg && !imgFailed ? (
                  <img
                    src={safeImg}
                    alt={c.alt ?? `${c.title}${c.subtitle ? ` — ${c.subtitle}` : ''}`}
                    draggable={false}
                    loading={i < 2 ? 'eager' : 'lazy'}
                    referrerPolicy="no-referrer"
                    style={c.imagePosition ? { objectPosition: c.imagePosition } : undefined}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [i]: true,
                      }))
                    }
                  />
                ) : (
                  <div className="tss-card-fallback" aria-hidden="true" />
                )}

                <div className="tss-body">
                  <div className="tss-top">
                    <span className="tss-num">{pad2(i + 1)}</span>
                    {c.kicker && <span className="tss-kick">{c.kicker}</span>}
                  </div>

                  <div className="tss-bottom">
                    <div className="tss-copy">
                      <h3 className="tss-title">{c.title}</h3>
                      {c.subtitle && <p className="tss-subtitle">{c.subtitle}</p>}

                      {c.bullets && c.bullets.length > 0 ? (
                        <ul className="tss-bullets">
                          {c.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>
                              <span className="tss-bullet-dash" aria-hidden="true">
                                —
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        c.description && <p className="tss-desc">{c.description}</p>
                      )}

                      {c.renderExtra ? (
                        <div className="tss-extra">{c.renderExtra}</div>
                      ) : (
                        c.tags &&
                        c.tags.length > 0 && (
                          <ul className="tss-tags">
                            {c.tags.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        )
                      )}
                    </div>

                    {(c.price || (c.cta && safeHref)) && (
                      <div className="tss-buy">
                        {c.price && (
                          <div>
                            <div className="tss-price">{c.price}</div>
                            {c.priceNote && <span className="tss-note">{c.priceNote}</span>}
                          </div>
                        )}
                        {c.cta && safeHref && (
                          <a
                            className="tss-cta"
                            href={safeHref}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                          >
                            {c.cta}
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M2 7h10M8 3l4 4-4 4"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="tss-shade"
                  aria-hidden="true"
                  ref={(el) => {
                    shades.current[i] = el;
                  }}
                />
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
