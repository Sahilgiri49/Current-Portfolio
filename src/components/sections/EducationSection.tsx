import { useEffect, useRef, useState } from 'react';
import { SEED_EDUCATION } from '../../data/seedPortfolio';
import { gsap, usePrefersReducedMotion } from '../../lib/motion/gsap';
import { sanitizeUrl } from '../../lib/validation/schemas';
import type { EducationItem } from '../../types/portfolio';

interface EducationSectionProps {
  education: EducationItem[];
}

function resolveEducationSeed(edu: EducationItem): EducationItem | undefined {
  return (
    SEED_EDUCATION.find((seed) => seed.id === edu.id) ??
    SEED_EDUCATION.find(
      (seed) => seed.institution.trim().toLowerCase() === edu.institution.trim().toLowerCase()
    )
  );
}

export function EducationSection({ education }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || education.length === 0 || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.edu-stacked-panel', section);

      panels.forEach((panel, idx) => {
        // Typographic masked reveal for grades, years, and degree titles
        const masks = panel.querySelectorAll('.edu-mask-reveal');
        if (masks.length > 0) {
          gsap.fromTo(
            masks,
            { yPercent: 35, opacity: 0.1 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.07,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: panel,
                start: 'top 76%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        // Stacked depth recession on every panel except the final one
        if (idx < panels.length - 1) {
          const nextPanel = panels[idx + 1];
          gsap.to(panel, {
            scale: 0.94,
            y: -24,
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: nextPanel,
              start: 'top 86%',
              end: 'top 24%',
              scrub: 0.8,
            },
          });
        }
      });
    }, section);

    return () => ctx.revert();
  }, [education, reducedMotion]);

  return (
    <section
      id="education"
      ref={sectionRef}
      aria-labelledby="education-heading"
      className="relative py-24 sm:py-32 lg:py-36 border-b border-[#2C3035]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-14 border-b border-[#2C3035]">
          <div>
            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-mono-tech text-xs text-[#A8BBA8]">05.</span>
              <span className="font-mono-tech text-xs text-[#92979F]">Academic Foundation</span>
            </div>
            <h2 id="education-heading" className="font-display text-section-display font-semibold text-[#E8E8E3]">
              Education
            </h2>
          </div>
          <p className="font-mono-tech text-xs text-[#92979F]">
            Computer Engineering · Artificial Intelligence &amp; Machine Learning
          </p>
        </div>

        {/* Layered Sticky Academic Panels */}
        <div className="space-y-8 lg:space-y-12">
          {education.map((edu, idx) => {
            const seed = resolveEducationSeed(edu);
            const bgUrl = sanitizeUrl(edu.backgroundImageUrl?.trim() || seed?.backgroundImageUrl || '');
            const imagePosition = edu.imagePosition || seed?.imagePosition || 'center center';
            const showBg = Boolean(bgUrl) && !failedImages[edu.id];

            return (
              <article
                key={edu.id}
                data-testid={`education-card-${idx}`}
                className="edu-stacked-panel group relative overflow-hidden lg:sticky bg-[#191B1E] border border-[#2C3035] p-7 sm:p-10 lg:p-14 will-change-transform"
                style={{ top: `${96 + idx * 24}px` }}
              >
                {/* Full-bleed Campus Background Image + Editorial Dark Scrim */}
                {showBg && (
                  <>
                    <img
                      src={bgUrl}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: imagePosition }}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [edu.id]: true,
                        }))
                      }
                      className="pointer-events-none select-none absolute inset-0 h-full w-full object-cover opacity-40 saturate-[0.75] contrast-[1.06] transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-55"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(96deg,rgba(16,17,18,0.92)_0%,rgba(16,17,18,0.80)_52%,rgba(16,17,18,0.58)_100%),linear-gradient(0deg,rgba(16,17,18,0.82)_0%,rgba(16,17,18,0.28)_55%,rgba(16,17,18,0.42)_100%)]"
                    />
                  </>
                )}

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  {/* Left Oversized Academic Typography */}
                  <div className="lg:col-span-8 space-y-5">
                    <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs text-[#92979F]">
                      <span className="text-[#A8BBA8]">0{idx + 1}</span>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#E8E8E3]/80">
                        {edu.startDate ? `${edu.startDate} — ` : ''}
                        {edu.endDate}
                      </span>
                      {edu.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E8E8E3]/75">{edu.location}</span>
                        </>
                      )}
                    </div>

                    <div className="mask-line">
                      <h3 className="edu-mask-reveal font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#E8E8E3] leading-[1.06] tracking-tight">
                        {edu.degree}
                      </h3>
                    </div>

                    <div className="mask-line">
                      <p className="edu-mask-reveal text-lg sm:text-xl text-[#E8E8E3]/95 font-medium">
                        {edu.institution}
                      </p>
                    </div>

                    {edu.description && (
                      <p className="text-sm sm:text-base text-[#E8E8E3]/80 leading-relaxed max-w-2xl pt-2">
                        {edu.description}
                      </p>
                    )}
                  </div>

                  {/* Right Verified Academic Metric / Graduation Marker */}
                  <div className="lg:col-span-4 lg:border-l lg:border-[#E8E8E3]/15 lg:pl-10 flex flex-col justify-between gap-6">
                    <div>
                      <p className="font-mono-tech text-xs text-[#E8E8E3]/70 mb-2">
                        Verified Standing
                      </p>
                      <div className="mask-line">
                        <p className="edu-mask-reveal font-display text-4xl sm:text-5xl font-bold text-[#A8BBA8] tabular-nums">
                          {edu.grade || edu.endDate}
                        </p>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#E8E8E3]/15 space-y-2 text-xs font-mono-tech text-[#92979F]">
                      {edu.specialization && (
                        <div>
                          <span className="block text-[#92979F] mb-0.5">Track</span>
                          <span className="text-[#E8E8E3]">{edu.specialization}</span>
                        </div>
                      )}
                      <div>
                        <span className="block text-[#92979F] mb-0.5">Timeline</span>
                        <span className="text-[#E8E8E3]">{edu.endDate}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
