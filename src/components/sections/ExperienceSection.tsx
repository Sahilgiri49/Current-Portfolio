import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, usePrefersReducedMotion } from '../../lib/motion/gsap';
import { extractExperienceTechnologies } from '../../lib/icons/brandRegistry';
import type { ExperienceItem } from '../../types/portfolio';
import { BrandIcon } from '../ui/BrandIcon';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [activeId, setActiveId] = useState<string>(experiences[0]?.id ?? '');

  useEffect(() => {
    const section = sectionRef.current;
    const spine = spineRef.current;
    const wrap = timelineWrapRef.current;
    if (!section || !wrap || experiences.length === 0) return;

    const ctx = gsap.context(() => {
      // Self-drawing vertical timeline spine scrubbed to scroll progress
      if (spine && !reducedMotion) {
        gsap.fromTo(
          spine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: 0.7,
            },
          }
        );
      }

      // Illuminate active entry + independent period indicator & text-mask reveals
      experiences.forEach((exp) => {
        const entryEl = wrap.querySelector<HTMLElement>(`[data-exp-id="${exp.id}"]`);
        if (!entryEl) return;

        ScrollTrigger.create({
          trigger: entryEl,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveId(exp.id),
          onEnterBack: () => setActiveId(exp.id),
        });

        if (!reducedMotion) {
          const periodEl = entryEl.querySelector('.exp-period-shift');
          const maskLines = entryEl.querySelectorAll('.exp-mask-text');

          if (periodEl) {
            gsap.fromTo(
              periodEl,
              { y: 18, opacity: 0.35 },
              {
                y: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: entryEl,
                  start: 'top 82%',
                  end: 'top 46%',
                  scrub: 0.7,
                },
              }
            );
          }

          if (maskLines.length > 0) {
            gsap.fromTo(
              maskLines,
              { yPercent: 28, opacity: 0.12 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.06,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: entryEl,
                  start: 'top 78%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          }
        }
      });
    }, section);

    return () => ctx.revert();
  }, [experiences, reducedMotion]);

  const activeExp = experiences.find((e) => e.id === activeId) ?? experiences[0];

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="relative py-24 sm:py-32 lg:py-36 border-b border-[#2C3035]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Editorial Header & Live Active Period Indicator */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono-tech text-xs text-[#A8BBA8]">04.</span>
              <span className="font-mono-tech text-xs text-[#92979F]">Career &amp; Leadership</span>
            </div>
            <h2 id="experience-heading" className="font-display text-section-display font-semibold text-[#E8E8E3]">
              Experience
            </h2>
            <p className="text-sm text-[#92979F] leading-relaxed max-w-sm">
              Hands-on software engineering internships, developer community work, and technical event
              leadership—keeping each role’s scope clearly distinguished.
            </p>

            {activeExp && (
              <div className="pt-6 border-t border-[#2C3035] space-y-1.5">
                <p className="font-mono-tech text-xs text-[#A8BBA8]">{activeExp.period}</p>
                <p className="font-display text-base font-medium text-[#E8E8E3]">
                  {activeExp.organization}
                </p>
                <p className="font-mono-tech text-xs text-[#92979F]">{activeExp.track}</p>
              </div>
            )}
          </div>

          {/* Progressive Self-Drawing Vertical Timeline */}
          <div ref={timelineWrapRef} className="lg:col-span-8 relative pl-7 sm:pl-10">
            {/* Static subtle rail */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3 top-2 bottom-2 w-[1px] bg-[#2C3035]"
            />
            {/* Scrubbed Sage Drawing Spine */}
            <div
              ref={spineRef}
              aria-hidden="true"
              className="absolute left-2 sm:left-3 top-2 bottom-2 w-[1px] bg-[#A8BBA8] origin-top will-change-transform"
            />

            <ol className="space-y-14 sm:space-y-16">
              {experiences.map((exp, idx) => {
                const isActive = exp.id === activeId;
                const expTechs = extractExperienceTechnologies(exp);
                return (
                  <li
                    key={exp.id}
                    data-exp-id={exp.id}
                    className={`relative pb-12 border-b border-[#2C3035]/70 last:border-b-0 transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    {/* Timeline Node Indicator */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] sm:-left-[33px] top-1.5 w-2.5 h-2.5 border transition-colors duration-200 ${
                        isActive
                          ? 'bg-[#A8BBA8] border-[#A8BBA8]'
                          : 'bg-[#101112] border-[#5C616A]'
                      }`}
                    />

                    {/* Period & Track Row (Independently Animated) */}
                    <div className="exp-period-shift flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-mono-tech text-xs text-[#A8BBA8]">
                        {exp.period}
                      </span>
                      <span className="font-mono-tech text-xs text-[#92979F]">
                        0{idx + 1} · {exp.track}
                        {exp.statusLabel ? ` / ${exp.statusLabel}` : ''}
                      </span>
                    </div>

                    {/* Organization & Role Masked Reveal */}
                    <div className="mask-line mb-1">
                      <h3 className="exp-mask-text font-display text-2xl sm:text-3xl font-semibold text-[#E8E8E3]">
                        {exp.role}
                      </h3>
                    </div>

                    <div className="mask-line mb-5">
                      <p className="exp-mask-text text-sm sm:text-base text-[#92979F] font-medium">
                        {exp.organization}
                        {exp.location ? ` — ${exp.location}` : ''}
                      </p>
                    </div>

                    {/* Responsibilities List */}
                    <ul className="space-y-2.5 max-w-2xl">
                      {exp.responsibilities.map((item, rIdx) => (
                        <li key={rIdx} className="mask-line">
                          <p className="exp-mask-text text-sm sm:text-[15px] text-[#E8E8E3]/82 leading-relaxed flex gap-3">
                            <span className="font-mono-tech text-xs text-[#A8BBA8] pt-1 shrink-0">
                              —
                            </span>
                            <span>{item}</span>
                          </p>
                        </li>
                      ))}
                    </ul>

                    {/* Experience-Related Monochrome Technology Indicators */}
                    {expTechs.length > 0 && (
                      <ul
                        aria-label={`${exp.role} technologies`}
                        className="mt-5 pt-4 border-t border-[#2C3035]/50 flex flex-wrap items-center gap-2.5 -ml-2"
                      >
                        {expTechs.map((tech) => (
                          <li key={tech}>
                            <BrandIcon
                              name={tech}
                              size={18}
                              className="w-9 h-9"
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
