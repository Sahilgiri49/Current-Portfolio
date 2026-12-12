import { useMemo } from 'react';
import { SEED_EXPERIENCES } from '../../data/seedPortfolio';
import { extractExperienceTechnologies } from '../../lib/icons/brandRegistry';
import type { ExperienceItem } from '../../types/portfolio';
import { BrandIcon } from '../ui/BrandIcon';
import TiltStackScroll, { type TiltStackCard } from '../ui/tilt-stack-scroll';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

function resolveSeedFallback(exp: ExperienceItem): ExperienceItem | undefined {
  return (
    SEED_EXPERIENCES.find((seed) => seed.id === exp.id) ??
    SEED_EXPERIENCES.find(
      (seed) => seed.role.trim().toLowerCase() === exp.role.trim().toLowerCase()
    )
  );
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const cards = useMemo<TiltStackCard[]>(() => {
    return experiences.map((exp) => {
      const seed = resolveSeedFallback(exp);
      const image = exp.imageUrl?.trim() || seed?.imageUrl || '';
      const imagePosition = exp.imagePosition || seed?.imagePosition;
      const href = exp.referenceUrl?.trim() || seed?.referenceUrl || '';
      const ctaLabel = exp.referenceLabel?.trim() || seed?.referenceLabel || '';
      const expTechs = extractExperienceTechnologies(exp);

      const kickerParts = [exp.track, exp.statusLabel].filter(Boolean);
      const subtitle = exp.location
        ? `${exp.organization} — ${exp.location}`
        : exp.organization;

      return {
        id: exp.id,
        title: exp.role,
        subtitle,
        kicker: kickerParts.join(' · '),
        bullets: exp.responsibilities,
        image,
        imagePosition,
        alt: `${exp.role} at ${exp.organization}`,
        price: exp.period,
        priceNote: exp.location || exp.statusLabel,
        cta: href ? ctaLabel || 'Explore' : undefined,
        href: href || undefined,
        accent: '#A8BBA8',
        renderExtra:
          expTechs.length > 0 ? (
            <ul
              aria-label={`${exp.role} technologies`}
              className="flex flex-wrap items-center gap-2 -ml-1.5"
            >
              {expTechs.map((tech) => (
                <li key={tech}>
                  <BrandIcon
                    name={tech}
                    size={18}
                    className="w-9 h-9 bg-[#101112]/60 border border-[#E8E8E3]/10 rounded-sm"
                  />
                </li>
              ))}
            </ul>
          ) : undefined,
      };
    });
  }, [experiences]);

  if (cards.length === 0) return null;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative border-b border-[#2C3035]"
    >
      <TiltStackScroll
        cards={cards}
        eyebrowIndex="04."
        eyebrow="Career & Leadership"
        heading="Experience"
        headingId="experience-heading"
        subheading="Hands-on software engineering internships, developer community work, and technical event leadership—scroll through each role."
        height="100svh"
        snap={true}
      />
    </section>
  );
}
