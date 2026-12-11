import { useEffect, useMemo, useRef } from 'react';
import { gsap, usePrefersReducedMotion } from '../../lib/motion/gsap';
import type { AchievementItem, CertificateItem } from '../../types/portfolio';
import GalleryBlock, { type GalleryPhotoItem } from '../ui/gallery-4';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
  certificates: CertificateItem[];
}

export function AchievementsSection({ achievements, certificates }: AchievementsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const galleryItems = useMemo<GalleryPhotoItem[]>(() => {
    const combined = [
      ...achievements.map((a) => ({ ...a, kind: 'achievement' as const })),
      ...certificates.map((c) => ({ ...c, kind: 'certificate' as const })),
    ];

    return combined.map((entry) => ({
      id: `${entry.kind}-${entry.id}`,
      title: entry.title,
      subtitle: entry.issuer,
      category: entry.category,
      date: entry.date,
      bio: entry.description,
      src: entry.imageUrl,
      pdfUrl: entry.pdfUrl,
      credentialId: entry.credentialId,
      verificationUrl: entry.verificationUrl,
    }));
  }, [achievements, certificates]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || galleryItems.length === 0 || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray<HTMLElement>('.ach-bento-tile', section);
      if (tiles.length > 0) {
        gsap.fromTo(
          tiles,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [galleryItems.length, reducedMotion]);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      aria-labelledby="achievements-heading"
      className="relative py-24 sm:py-32 lg:py-36 border-b border-[#2C3035]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-12 border-b border-[#2C3035]">
          <div>
            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-mono-tech text-xs text-[#A8BBA8]">06.</span>
              <span className="font-mono-tech text-xs text-[#92979F]">Verified Milestones</span>
            </div>
            <h2
              id="achievements-heading"
              className="font-display text-section-display font-semibold text-[#E8E8E3]"
            >
              Achievements &amp; Recognition
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <p className="text-sm text-[#92979F] max-w-sm sm:text-right">
              Hover any frame to reveal full context and color, or click to inspect in full view.
            </p>
            <span className="font-mono-tech text-xs text-[#A8BBA8] tabular-nums">
              {String(galleryItems.length).padStart(2, '0')} Milestones
            </span>
          </div>
        </div>

        <GalleryBlock items={galleryItems} />
      </div>
    </section>
  );
}
