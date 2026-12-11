import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, usePrefersReducedMotion } from '../../lib/motion/gsap';
import type { SkillCategoryItem, SkillItem } from '../../types/portfolio';
import { BrandIcon } from '../ui/BrandIcon';

interface SkillsSectionProps {
  categories: SkillCategoryItem[];
  skills: SkillItem[];
}

export function SkillsSection({ categories, skills }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [activeCategoryId, setActiveCategoryId] = useState<string>(categories[0]?.id ?? '');

  const grouped = useMemo(() => {
    return categories.map((cat) => ({
      ...cat,
      items: skills
        .filter((s) => s.categoryId === cat.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  }, [categories, skills]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === activeCategoryId)) {
      setActiveCategoryId(categories[0].id);
    }
  }, [categories, activeCategoryId]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || grouped.length === 0) return;

    const ctx = gsap.context(() => {
      grouped.forEach((cat) => {
        const block = section.querySelector<HTMLElement>(`[data-skill-cat="${cat.id}"]`);
        if (!block) return;

        ScrollTrigger.create({
          trigger: block,
          start: 'top 52%',
          end: 'bottom 45%',
          onEnter: () => setActiveCategoryId(cat.id),
          onEnterBack: () => setActiveCategoryId(cat.id),
        });

        if (!reducedMotion) {
          const rows = block.querySelectorAll('.skill-mask-item');
          if (rows.length > 0) {
            gsap.fromTo(
              rows,
              { y: 16, opacity: 0.12 },
              {
                y: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.04,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: block,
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
  }, [grouped, reducedMotion]);

  const handleManualCategorySelect = (categoryId: string) => {
    setActiveCategoryId(categoryId);
    const el = sectionRef.current?.querySelector<HTMLElement>(`[data-skill-cat="${categoryId}"]`);
    el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  };

  const activeIndex = Math.max(
    0,
    grouped.findIndex((c) => c.id === activeCategoryId)
  );
  const activeCategory = grouped[activeIndex];

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative py-24 sm:py-32 lg:py-36 border-b border-[#2C3035]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Sticky Heading & Manual Category Directory */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
            <div className="space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tech text-xs text-[#A8BBA8]">03.</span>
                <span className="font-mono-tech text-xs text-[#92979F]">
                  Technical Directory
                </span>
              </div>
              <h2 id="skills-heading" className="font-display text-section-display font-semibold text-[#E8E8E3]">
                Skills &amp; Stack
              </h2>
              <p className="text-sm text-[#92979F] leading-relaxed max-w-sm">
                Structured overview of languages, frameworks, databases, and tools applied across
                backend systems and AI projects.
              </p>
            </div>

            {/* Active Indicator */}
            {activeCategory && (
              <div className="pt-5 border-t border-[#2C3035]">
                <p className="font-mono-tech text-xs text-[#A8BBA8] mb-1">
                  0{activeIndex + 1} / 0{grouped.length}
                </p>
                <p className="font-display text-lg font-medium text-[#E8E8E3]">
                  {activeCategory.name}
                </p>
              </div>
            )}

            {/* Manual Category Selector (Accessible buttons — no interference with native scroll) */}
            <nav aria-label="Skill categories" className="flex flex-wrap lg:flex-col gap-1.5">
              {grouped.map((cat, idx) => {
                const isActive = cat.id === activeCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleManualCategorySelect(cat.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex items-center justify-between gap-4 px-3 py-2 text-left text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      isActive
                        ? 'text-[#E8E8E3] bg-[#191B1E] border border-[#A8BBA8]/60'
                        : 'text-[#92979F] hover:text-[#E8E8E3] border border-transparent hover:border-[#2C3035]'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="font-mono-tech text-[11px] text-[#92979F]">
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Column: Editorial Directory Rows with Staggered Mask Reveals */}
          <div className="lg:col-span-8 divide-y divide-[#2C3035] border-t border-b border-[#2C3035]">
            {grouped.map((cat, idx) => {
              const isActive = cat.id === activeCategoryId;
              return (
                <div
                  key={cat.id}
                  data-skill-cat={cat.id}
                  className={`py-10 sm:py-12 transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono-tech text-xs text-[#A8BBA8]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#E8E8E3]">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="font-mono-tech text-xs text-[#92979F]">
                      {cat.items.length} technologies
                    </span>
                  </div>

                  {cat.description && (
                    <p className="text-sm text-[#92979F] mb-7 max-w-2xl leading-relaxed">
                      {cat.description}
                    </p>
                  )}

                  {/* Curated Monochromatic Brand Logo Collection (Tooltips on hover, focus & tap) */}
                  <ul
                    aria-label={`${cat.name} technologies`}
                    className="flex flex-wrap items-center gap-x-5 gap-y-4 sm:gap-x-7 sm:gap-y-5 pt-1"
                  >
                    {cat.items.map((skill) => (
                      <li key={skill.id} className="skill-mask-item">
                        <BrandIcon
                          name={skill.name}
                          sublabel={skill.proficiencyNote || undefined}
                          size={30}
                          className="w-12 h-12 sm:w-[52px] sm:h-[52px]"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
