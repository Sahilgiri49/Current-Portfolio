import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { gsap, usePrefersReducedMotion } from '../../lib/motion/gsap';
import type { ProfileData } from '../../types/portfolio';

interface AboutSectionProps {
  profile: ProfileData;
  mediaAnchorRef: RefObject<HTMLDivElement | null>;
}

const ACCENT_WORDS = new Set([
  'complex',
  'problems',
  'reliable',
  'software.',
  'backend',
  'intelligence',
  'cloud',
]);

export function AboutSection({ profile, mediaAnchorRef }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leadRef = useRef<HTMLParagraphElement | null>(null);
  const narrativeColRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const leadWords = useMemo(() => profile.aboutLead.trim().split(/\s+/), [profile.aboutLead]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Progressive scroll-linked word illumination on the About Me editorial headline
      const wordSpans = leadRef.current?.querySelectorAll('.about-word');
      if (wordSpans && wordSpans.length > 0) {
        gsap.fromTo(
          wordSpans,
          { opacity: 0.34 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: leadRef.current,
              start: 'top 95%',
              end: 'bottom 58%',
              scrub: 0.65,
            },
          }
        );
      }

      // 2. Smooth right-side content arrival synchronized with the incoming shared video
      if (narrativeColRef.current) {
        gsap.fromTo(
          narrativeColRef.current,
          { opacity: 0.15, y: 36 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              end: 'top 30%',
              scrub: 0.75,
            },
          }
        );
      }

      // 3. Understated editorial metadata caption fades in once the persistent video arrives
      if (captionRef.current) {
        gsap.fromTo(
          captionRef.current,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: captionRef.current,
              start: 'top 86%',
              end: 'top 62%',
              scrub: 0.6,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, profile.aboutLead]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative py-24 sm:py-32 lg:py-36 border-b border-[#2C3035]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Index Header */}
        <div className="flex items-baseline justify-between gap-4 pb-8 mb-14 lg:mb-16 border-b border-[#2C3035]">
          <div className="flex items-baseline gap-4">
            <span className="font-mono-tech text-xs text-[#A8BBA8]">01.</span>
            <h2
              id="about-heading"
              className="font-display text-sm font-medium tracking-wide text-[#92979F]"
            >
              About
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#92979F]">
            AI &amp; ML Foundation → Backend &amp; Cloud
          </span>
        </div>

        {/* Continuous Editorial Two-Column Composition: Settled Video Left, Heading & Story Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Destination Geometry Anchor for the Single Persistent Living Video */}
          <div className="lg:col-span-5">
            <div
              ref={mediaAnchorRef}
              data-testid="about-media-anchor"
              aria-hidden="true"
              className="w-full aspect-[4/3]"
            />
            <div
              ref={captionRef}
              className="mt-4 flex items-center justify-between text-xs font-mono-tech text-[#92979F]"
            >
              <span>{profile.name}</span>
              <span>{profile.location}</span>
            </div>
          </div>

          {/* Right Column: About Me Heading, Progressive Word-Illuminated Lead, Narrative & Annotations */}
          <div
            ref={narrativeColRef}
            className="lg:col-span-7 flex flex-col justify-between space-y-9 will-change-transform"
          >
            <div>
              <p
                ref={leadRef}
                className="font-display font-semibold text-section-display leading-[1.1] tracking-tight"
              >
                {leadWords.map((word, idx) => {
                  const isAccent = ACCENT_WORDS.has(word.toLowerCase());
                  return (
                    <span
                      key={`${word}-${idx}`}
                      className={`about-word inline-block mr-[0.28em] transition-colors ${
                        isAccent ? 'text-[#A8BBA8]' : 'text-[#E8E8E3]'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>
            </div>

            <div className="space-y-6 text-base sm:text-[17px] text-[#E8E8E3]/86 leading-[1.75] max-w-2xl">
              {profile.aboutStory
                .split('\n')
                .filter(Boolean)
                .map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
            </div>

            {/* Clean Hairline Technical Annotations (Zero Cards / Zero Pills) */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#2C3035]">
              <div>
                <dt className="font-mono-tech text-xs text-[#92979F] mb-2">Primary Focus</dt>
                <dd className="text-sm font-medium text-[#E8E8E3] leading-relaxed">
                  Python Backend APIs, FastAPI, Flask &amp; Cloud Workflows
                </dd>
              </div>
              <div>
                <dt className="font-mono-tech text-xs text-[#92979F] mb-2">Academic Foundation</dt>
                <dd className="text-sm font-medium text-[#E8E8E3] leading-relaxed">
                  Diploma in AI &amp; ML (92.25%) · B.Tech Computer Engineering
                </dd>
              </div>
              <div>
                <dt className="font-mono-tech text-xs text-[#92979F] mb-2">
                  Community &amp; Practice
                </dt>
                <dd className="text-sm font-medium text-[#E8E8E3] leading-relaxed">
                  GDG Pune Backend · Launched Global · IT Networkz Alumni
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
