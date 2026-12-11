import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger, usePrefersReducedMotion } from '../../lib/motion/gsap';
import { calculateHorizontalScrollMetrics, sanitizeUrl } from '../../lib/validation/schemas';
import type { ProjectItem } from '../../types/portfolio';
import { ProjectVisualizer } from '../projects/ProjectVisualizer';
import { BrandIcon } from '../ui/BrandIcon';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const reducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);

  const count = projects.length;

  useEffect(() => {
    const section = sectionRef.current;
    const pinStage = pinStageRef.current;
    const track = trackRef.current;
    if (!section || !pinStage || !track || count === 0 || reducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop pinned horizontal showcase — dynamically calculated from project count
      mm.add('(min-width: 1024px)', () => {
        const slides = gsap.utils.toArray<HTMLElement>('.project-slide', track);
        const titles = gsap.utils.toArray<HTMLElement>('.project-title-parallax', track);
        if (slides.length <= 1) return;

        const computeTravel = () => {
          const stageWidth = pinStage.clientWidth || window.innerWidth;
          const totalWidth = track.scrollWidth;
          const maxShift = Math.max(0, totalWidth - stageWidth + 64);
          return maxShift;
        };

        const computeScrollEnd = () => {
          const metrics = calculateHorizontalScrollMetrics(
            slides.length,
            pinStage.clientWidth || window.innerWidth,
            Math.min(1060, Math.round((pinStage.clientWidth || 1280) * 0.78)),
            48
          );
          return `+=${Math.max(metrics.scrollDistancePx, computeTravel() * 1.15)}`;
        };

        const tween = gsap.to(track, {
          x: () => -computeTravel(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinStage,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            end: computeScrollEnd,
            onUpdate: (self) => {
              const prog = self.progress;
              setOverallProgress(prog);
              const rawIdx = prog * (slides.length - 1);
              setActiveIndex(Math.round(rawIdx));

              // Per-slide dynamic scale, opacity, and independent title parallax
              slides.forEach((slide, i) => {
                const distance = Math.abs(rawIdx - i);
                const clamped = Math.min(1, distance);
                const scale = 1 - clamped * 0.065;
                const opacity = 1 - clamped * 0.45;
                gsap.set(slide, {
                  scale,
                  opacity,
                });

                const titleEl = titles[i];
                if (titleEl) {
                  const dirOffset = (i - rawIdx) * 38;
                  gsap.set(titleEl, { x: dirOffset });
                }
              });
            },
          },
        });

        triggerRef.current = tween.scrollTrigger ?? null;
      });

      // Mobile natural vertical reveals
      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray<HTMLElement>('.project-mobile-card', section).forEach((card) => {
          gsap.from(card, {
            y: 28,
            opacity: 0.2,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          });
        });
      });
    }, section);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [count, reducedMotion, projects.map((p) => p.id).join(',')]);

  const jumpToProject = (index: number) => {
    const st = triggerRef.current;
    if (st && count > 1) {
      const targetProgress = index / (count - 1);
      const targetY = st.start + targetProgress * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    const mobileEl = document.getElementById(`project-card-${projects[index]?.slug}`);
    mobileEl?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  if (count === 0) {
    return (
      <section id="projects" className="py-24 border-b border-[#2C3035]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <p className="font-mono-tech text-xs text-[#A8BBA8] mb-3">02. Projects</p>
          <p className="text-[#92979F]">No published projects are currently available.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative border-b border-[#2C3035]"
    >
      {/* Desktop Pinned Horizontal Showcase */}
      <div
        ref={pinStageRef}
        className="hidden lg:flex flex-col justify-between min-h-screen py-20 overflow-hidden bg-[#101112]"
      >
        {/* Top Bar Inside Pinned Stage: Heading + Direct Accessible Project Jump Selector */}
        <div className="max-w-[1360px] w-full mx-auto px-8 pb-6 border-b border-[#2C3035] flex items-end justify-between gap-6">
          <div>
            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-mono-tech text-xs text-[#A8BBA8]">02.</span>
              <span className="font-mono-tech text-xs text-[#92979F]">
                Selected Engineering Work
              </span>
            </div>
            <h2 id="projects-heading" className="font-display text-3xl xl:text-4xl font-semibold text-[#E8E8E3]">
              Project Showcase
            </h2>
          </div>

          {/* Direct Accessible Project Navigation (Zero Scroll Trap) */}
          <div role="tablist" aria-label="Jump directly to a project" className="flex items-center gap-1.5 flex-wrap justify-end">
            {projects.map((project, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => jumpToProject(idx)}
                  className={`px-3 py-1.5 text-xs font-mono-tech border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'border-[#A8BBA8] text-[#E8E8E3] bg-[#191B1E]'
                      : 'border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] hover:border-[#3E444C]'
                  }`}
                >
                  0{idx + 1} · {project.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Scrubbed Track */}
        <div className="flex-1 flex items-center overflow-hidden my-6">
          <div
            ref={trackRef}
            className="flex items-stretch gap-12 px-[max(2rem,calc((100vw-1360px)/2+2rem))] will-change-transform"
          >
            {projects.map((project, idx) => {
              const slideProgress =
                count <= 1
                  ? 0.7
                  : Math.max(0, Math.min(1, 1 - Math.abs(overallProgress * (count - 1) - idx) * 0.75));
              const githubHref = sanitizeUrl(project.githubUrl);
              const demoHref = sanitizeUrl(project.liveDemoUrl);

              return (
                <article
                  key={project.id}
                  className="project-slide w-[78vw] max-w-[1080px] shrink-0 grid grid-cols-12 gap-8 border border-[#2C3035] bg-[#191B1E] p-8 xl:p-10 will-change-transform"
                >
                  {/* Left: Independent Parallax Typography & Metadata */}
                  <div className="project-title-parallax col-span-5 flex flex-col justify-between will-change-transform">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono-tech text-[#92979F] mb-5">
                        <span className="text-[#A8BBA8]">Project 0{idx + 1}</span>
                        <span aria-hidden="true">/</span>
                        <span>{project.status}</span>
                        {project.year && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.year}</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-3xl xl:text-4xl font-bold text-[#E8E8E3] mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm font-medium text-[#A8BBA8] mb-5">
                        {project.subtitle}
                      </p>
                      <p className="text-sm text-[#92979F] leading-relaxed mb-6">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-6">
                      {/* Compact Monochromatic Brand Logo Tech Stack */}
                      <div className="pt-4 border-t border-[#2C3035]">
                        <p className="font-mono-tech text-[11px] text-[#92979F] mb-2.5">
                          Technology Stack
                        </p>
                        <ul
                          aria-label={`${project.title} technologies`}
                          className="flex flex-wrap items-center gap-2.5"
                        >
                          {project.techStack.map((tech) => (
                            <li key={tech}>
                              <BrandIcon
                                name={tech}
                                size={18}
                                className="w-8 h-8"
                              />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Read Case Study</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>

                        {githubHref && (
                          <BrandIcon
                            name="GitHub"
                            href={githubHref}
                            size={19}
                            ariaLabel={`View ${project.title} on GitHub`}
                            className="w-10 h-10"
                          />
                        )}

                        {demoHref && (
                          <a
                            href={demoHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link text-xs text-[#92979F] hover:text-[#E8E8E3] whitespace-nowrap"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Project-Specific Interactive Technical Visualization */}
                  <div className="col-span-7 min-h-[370px]">
                    <ProjectVisualizer project={project} scrollProgress={slideProgress} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Scrub Progress Indicator */}
        <div className="max-w-[1360px] w-full mx-auto px-8 pt-4 flex items-center justify-between gap-6">
          <div className="flex-1 h-[1px] bg-[#2C3035] overflow-hidden">
            <div
              className="h-full bg-[#A8BBA8] origin-left"
              style={{ transform: `scaleX(${Math.max(0.06, overallProgress)})` }}
            />
          </div>
          <span className="font-mono-tech text-xs text-[#92979F] whitespace-nowrap">
            0{Math.min(count, activeIndex + 1)} / 0{count} · Scroll horizontally
          </span>
        </div>
      </div>

      {/* Mobile & Tablet Natural Vertical Layout (Zero Scroll Trap, Zero Horizontal Overflow) */}
      <div className="lg:hidden py-20 px-5 sm:px-8 max-w-3xl mx-auto">
        <div className="pb-6 mb-10 border-b border-[#2C3035]">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-mono-tech text-xs text-[#A8BBA8]">02.</span>
            <span className="font-mono-tech text-xs text-[#92979F]">Selected Engineering Work</span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#E8E8E3]">Project Showcase</h2>
        </div>

        <div className="space-y-12">
          {projects.map((project, idx) => {
            const githubHref = sanitizeUrl(project.githubUrl);
            const demoHref = sanitizeUrl(project.liveDemoUrl);
            return (
              <article
                id={`project-card-${project.slug}`}
                key={project.id}
                className="project-mobile-card border border-[#2C3035] bg-[#191B1E] p-5 sm:p-6 space-y-6"
              >
                <div className="space-y-2">
                  <p className="font-mono-tech text-xs text-[#92979F]">
                    <span className="text-[#A8BBA8]">0{idx + 1}</span> · {project.status}
                    {project.year ? ` · ${project.year}` : ''}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#E8E8E3]">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#A8BBA8]">{project.subtitle}</p>
                  <p className="text-sm text-[#92979F] leading-relaxed pt-1">
                    {project.shortDescription}
                  </p>
                </div>

                <div className="min-h-[290px]">
                  <ProjectVisualizer project={project} scrollProgress={0.68} />
                </div>

                <div className="pt-3 border-t border-[#2C3035]">
                  <ul
                    aria-label={`${project.title} technologies`}
                    className="flex flex-wrap items-center gap-2"
                  >
                    {project.techStack.map((tech) => (
                      <li key={tech}>
                        <BrandIcon
                          name={tech}
                          size={18}
                          className="w-9 h-9"
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors min-h-[44px]"
                  >
                    <span>Read Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  {githubHref && (
                    <BrandIcon
                      name="GitHub"
                      href={githubHref}
                      size={20}
                      ariaLabel={`View ${project.title} on GitHub`}
                      className="w-11 h-11"
                    />
                  )}
                  {demoHref && (
                    <a
                      href={demoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link text-xs text-[#92979F] hover:text-[#E8E8E3] py-2"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
