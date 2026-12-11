import { useEffect, useRef, type RefObject } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap, usePrefersReducedMotion } from '../../lib/motion/gsap';
import type { ProfileData, SocialLinkItem } from '../../types/portfolio';
import { sanitizeUrl } from '../../lib/validation/schemas';
import { BrandIcon } from '../ui/BrandIcon';

interface HeroSectionProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  onOpenResume: () => void;
  mediaAnchorRef: RefObject<HTMLDivElement | null>;
}

export function HeroSection({
  profile,
  socialLinks,
  onOpenResume,
  mediaAnchorRef,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyColRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Immediate, snappy entrance mask reveal (never blocks LCP visibility)
      gsap.from('.hero-mask-reveal', {
        yPercent: 24,
        opacity: 0.01,
        duration: 0.72,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Scroll-driven text-mask upward exit as the shared video glides toward About Me
      const exitLines = section.querySelectorAll('.hero-exit-line');
      const exitBlocks = section.querySelectorAll('.hero-exit-block');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom 22%',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      if (exitLines.length > 0) {
        tl.to(
          exitLines,
          {
            yPercent: -68,
            opacity: 0,
            stagger: 0.04,
            ease: 'none',
          },
          0
        );
      }

      if (exitBlocks.length > 0) {
        tl.to(
          exitBlocks,
          {
            y: -36,
            opacity: 0,
            stagger: 0.05,
            ease: 'none',
          },
          0.08
        );
      }

      if (scrollHintRef.current) {
        tl.to(
          scrollHintRef.current,
          {
            opacity: 0,
            y: 12,
            ease: 'none',
          },
          0
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToProjects = () => {
    const target = document.getElementById('projects');
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-between pt-24 sm:pt-28 pb-10 border-b border-[#2C3035]/35"
    >
      <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center w-full py-6 lg:py-10">
          {/* Left Column: Editorial Identity & Actions */}
          <div ref={copyColRef} className="lg:col-span-6 flex flex-col justify-center relative z-10">
            <div className="mask-line mb-4">
              <p className="hero-mask-reveal hero-exit-line font-mono-tech text-xs sm:text-sm text-[#A8BBA8] tracking-wide">
                {profile.brandTagline}
              </p>
            </div>

            <div className="mask-line mb-4">
              <h1 className="hero-mask-reveal hero-exit-line font-display font-bold text-hero-display text-[#E8E8E3]">
                {profile.name}
              </h1>
            </div>

            <div className="mask-line mb-6">
              <p className="hero-mask-reveal hero-exit-line text-base sm:text-lg text-[#92979F] font-medium">
                {profile.roleSubtitle}
              </p>
            </div>

            <div className="mask-line mb-9 max-w-xl">
              <p className="hero-mask-reveal hero-exit-line text-base sm:text-lg text-[#E8E8E3]/88 leading-relaxed">
                {profile.heroIntro}
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="hero-mask-reveal hero-exit-block flex flex-wrap items-center gap-4 mb-10">
              <button
                type="button"
                onClick={scrollToProjects}
                className="px-6 py-3.5 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                Explore My Work
              </button>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] hover:text-[#A8BBA8] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <span>View Resume</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Verified Social Platform Logos & Location Metadata */}
            <div className="hero-mask-reveal hero-exit-block pt-5 border-t border-[#2C3035] flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#92979F]">
              <nav aria-label="Social links" className="flex items-center gap-1 -ml-2">
                {socialLinks.map((link) => {
                  const href = sanitizeUrl(link.url);
                  if (!href) return null;
                  return (
                    <BrandIcon
                      key={link.id}
                      name={link.platform}
                      href={href}
                      size={20}
                      ariaLabel={`${link.platform} (${link.label})`}
                      className="w-11 h-11"
                    />
                  );
                })}
              </nav>
              <span aria-hidden="true" className="hidden sm:inline text-[#2C3035] mx-1">
                /
              </span>
              <span className="font-mono-tech text-xs text-[#92979F]">
                {profile.location}
              </span>
            </div>
          </div>

          {/* Right Column: Source Geometry Anchor for the Single Persistent Living Video */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              ref={mediaAnchorRef}
              data-testid="hero-media-anchor"
              aria-hidden="true"
              className="w-full max-w-[640px] aspect-[4/3]"
            />
          </div>
        </div>
      </div>

      {/* Minimal Scroll Indicator */}
      <div
        ref={scrollHintRef}
        className="max-w-[1360px] w-full mx-auto px-5 sm:px-8 pt-4 flex items-center justify-between text-xs text-[#92979F]"
      >
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('about')?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
            });
          }}
          className="inline-flex items-center gap-2 hover:text-[#E8E8E3] transition-colors py-1"
        >
          <ArrowDown className="w-3.5 h-3.5 text-[#A8BBA8]" aria-hidden="true" />
          <span className="font-mono-tech">Scroll to explore</span>
        </a>
        <span className="font-mono-tech hidden sm:inline">{profile.headline}</span>
      </div>
    </section>
  );
}
