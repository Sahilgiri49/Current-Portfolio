import { useCallback, useEffect, useRef } from 'react';
import {
  gsap,
  ScrollTrigger,
  scheduleScrollTriggerRefresh,
  usePrefersReducedMotion,
} from '../../lib/motion/gsap';
import {
  computeSharedMediaFrame,
  measureRelativeBox,
  type AnchorBox,
} from '../../lib/motion/sharedMediaGeometry';
import type { ProfileData, SocialLinkItem } from '../../types/portfolio';
import { HeroSection } from './HeroSection';
import { AboutSection } from './AboutSection';

export const HERO_WORKSTATION_VIDEO_SRC =
  '/assets/aistudio/gemini_generated_video_2769cfeb_75c06340.mp4';

interface HeroAboutShowcaseProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  onOpenResume: () => void;
}

export function HeroAboutShowcase({
  profile,
  socialLinks,
  onOpenResume,
}: HeroAboutShowcaseProps) {
  const sharedContainerRef = useRef<HTMLDivElement | null>(null);
  const heroAnchorRef = useRef<HTMLDivElement | null>(null);
  const aboutAnchorRef = useRef<HTMLDivElement | null>(null);
  const floatingWrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const anchorsRef = useRef<{ source: AnchorBox; target: AnchorBox } | null>(null);
  const progressRef = useRef<number>(0);
  const reducedMotion = usePrefersReducedMotion();

  const applyFrame = useCallback(
    (progress: number) => {
      const floatingEl = floatingWrapRef.current;
      const anchors = anchorsRef.current;
      if (!floatingEl || !anchors) return;

      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const frame = computeSharedMediaFrame(anchors.source, anchors.target, progress, {
        curvedTrajectory: isDesktop && !reducedMotion,
        arcLiftPx: 26,
        midScaleDip: 0.032,
      });

      const targetWidth = frame.width * frame.scale;
      const targetHeight = frame.height * frame.scale;

      floatingEl.style.width = `${targetWidth.toFixed(2)}px`;
      floatingEl.style.height = `${targetHeight.toFixed(2)}px`;
      floatingEl.style.transform = `translate3d(${frame.x.toFixed(2)}px, ${frame.y.toFixed(2)}px, 0)`;
      floatingEl.style.opacity = '1';
    },
    [reducedMotion]
  );

  const measureAnchors = useCallback(() => {
    const parent = sharedContainerRef.current;
    const heroAnchor = heroAnchorRef.current;
    const aboutAnchor = aboutAnchorRef.current;
    if (!parent || !heroAnchor || !aboutAnchor) return;

    const parentRect = parent.getBoundingClientRect();
    const source = measureRelativeBox(heroAnchor.getBoundingClientRect(), parentRect);
    const target = measureRelativeBox(aboutAnchor.getBoundingClientRect(), parentRect);

    if (source.width <= 0 || target.width <= 0) return;

    anchorsRef.current = { source, target };
    applyFrame(progressRef.current);
  }, [applyFrame]);

  // Continuous muted autoplay + offscreen pause only when BOTH Hero & About leave viewport (never resets currentTime)
  useEffect(() => {
    const video = videoRef.current;
    const container = sharedContainerRef.current;
    if (!video || !container) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const attemptPlay = () => {
      if (!document.hidden) {
        video.play().catch(() => {
          // Autoplay promise rejection ignored silently if browser policy defers until gesture
        });
      }
    };

    attemptPlay();

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible) {
          attemptPlay();
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: '180px 0px 180px 0px', threshold: 0.01 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (!video.paused) video.pause();
      } else {
        attemptPlay();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Geometry-based GSAP ScrollTrigger FLIP transition across Hero -> About
  useEffect(() => {
    const container = sharedContainerRef.current;
    const heroAnchor = heroAnchorRef.current;
    const aboutAnchor = aboutAnchorRef.current;
    if (!container || !heroAnchor || !aboutAnchor) return;

    measureAnchors();

    const proxy = { p: 0 };

    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          progressRef.current = proxy.p;
          applyFrame(proxy.p);
        },
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          endTrigger: aboutAnchor,
          end: 'center 54%',
          scrub: reducedMotion ? true : 0.65,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measureAnchors();
            progressRef.current = self.progress;
            applyFrame(self.progress);
          },
        },
      });
    }, container);

    const resizeObserver = new ResizeObserver(() => {
      measureAnchors();
      scheduleScrollTriggerRefresh(90);
    });
    resizeObserver.observe(container);
    resizeObserver.observe(heroAnchor);
    resizeObserver.observe(aboutAnchor);

    const onResize = () => {
      measureAnchors();
      scheduleScrollTriggerRefresh(90);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measureAnchors();
          ScrollTrigger.refresh();
        }
      });
    }

    const video = videoRef.current;
    const onMetadata = () => {
      measureAnchors();
      scheduleScrollTriggerRefresh(60);
    };
    video?.addEventListener('loadedmetadata', onMetadata);

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      video?.removeEventListener('loadedmetadata', onMetadata);
      ctx.revert();
    };
  }, [applyFrame, measureAnchors, reducedMotion]);

  return (
    <div ref={sharedContainerRef} className="relative" data-testid="hero-about-shared-stage">
      {/* Single Persistent Living Video Layer — never duplicated, never unmounted, never resets currentTime */}
      <div
        ref={floatingWrapRef}
        data-testid="persistent-hero-about-video"
        className="absolute top-0 left-0 z-20 pointer-events-none"
        style={{ opacity: 0 }}
      >
        <div className="hero-video-blend relative w-full h-full overflow-hidden">
          <video
            ref={videoRef}
            src={HERO_WORKSTATION_VIDEO_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            controls={false}
            aria-label={`${profile.name} coding and drinking tea at his desk`}
            className="w-full h-full object-cover object-center block select-none"
          />
          <div className="hero-video-edge-blur" aria-hidden="true" />
          <div className="hero-video-vignette" aria-hidden="true" />
        </div>
      </div>

      <HeroSection
        profile={profile}
        socialLinks={socialLinks}
        onOpenResume={onOpenResume}
        mediaAnchorRef={heroAnchorRef}
      />

      <AboutSection profile={profile} mediaAnchorRef={aboutAnchorRef} />
    </div>
  );
}
