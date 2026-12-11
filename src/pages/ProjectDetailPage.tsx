import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { usePageMetadata } from '../hooks/usePageMetadata';
import { sanitizeUrl } from '../lib/validation/schemas';
import { Navbar } from '../components/layout/Navbar';
import { ProjectVisualizer } from '../components/projects/ProjectVisualizer';
import { ResumeModal } from '../components/ui/ResumeModal';
import { BrandIcon } from '../components/ui/BrandIcon';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = usePortfolioData();
  const [resumeOpen, setResumeOpen] = useState(false);

  const projectIndex = useMemo(
    () => data.projects.findIndex((p) => p.slug === slug),
    [data.projects, slug]
  );
  const project = projectIndex >= 0 ? data.projects[projectIndex] : null;
  const prevProject = projectIndex > 0 ? data.projects[projectIndex - 1] : null;
  const nextProject =
    projectIndex >= 0 && projectIndex < data.projects.length - 1
      ? data.projects[projectIndex + 1]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  usePageMetadata({
    title: project
      ? `${project.title} — Engineering Case Study | Sahil Giri`
      : 'Project Not Found | Sahil Giri',
    description: project
      ? project.shortDescription
      : 'Requested engineering case study could not be found.',
    jsonLd: project
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: project.title,
          description: project.shortDescription,
          programmingLanguage: project.techStack,
          author: {
            '@type': 'Person',
            name: data.profile.name,
          },
          ...(sanitizeUrl(project.githubUrl) ? { codeRepository: sanitizeUrl(project.githubUrl) } : {}),
        }
      : null,
  });

  if (!project) {
    return (
      <div className="min-h-screen bg-[#101112] text-[#E8E8E3]">
        <Navbar resumeUrl={data.profile.resumeUrl} onOpenResume={() => setResumeOpen(true)} />
        <main className="max-w-3xl mx-auto px-5 sm:px-8 pt-36 pb-24 space-y-6">
          <p className="font-mono-tech text-xs text-[#A8BBA8]">404 · Case Study Not Found</p>
          <h1 className="font-display text-4xl font-bold">This project does not exist.</h1>
          <p className="text-[#92979F]">
            The project may have been moved, renamed, or unpublished.
          </p>
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>
        </main>
        <ResumeModal
          open={resumeOpen}
          resumeUrl={data.profile.resumeUrl}
          ownerName={data.profile.name}
          onClose={() => setResumeOpen(false)}
        />
      </div>
    );
  }

  const githubHref = sanitizeUrl(project.githubUrl);
  const demoHref = sanitizeUrl(project.liveDemoUrl);

  return (
    <div className="min-h-screen bg-[#101112] text-[#E8E8E3]">
      <a href="#case-study-main" className="skip-link">
        Skip to case study
      </a>

      <Navbar resumeUrl={data.profile.resumeUrl} onOpenResume={() => setResumeOpen(true)} />

      <main id="case-study-main" className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-24">
        {/* Breadcrumb Back Navigation */}
        <div className="mb-10">
          <Link
            to="/#projects"
            className="editorial-link font-mono-tech text-xs text-[#92979F] hover:text-[#E8E8E3]"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#A8BBA8]" aria-hidden="true" />
            <span>Back to Selected Projects</span>
          </Link>
        </div>

        {/* Case Study Header */}
        <header className="pb-12 mb-12 border-b border-[#2C3035] space-y-6">
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs text-[#92979F]">
            <span className="text-[#A8BBA8]">Case Study 0{projectIndex + 1}</span>
            <span aria-hidden="true">/</span>
            <span>{project.status}</span>
            {project.year && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#E8E8E3] tracking-tight">
            {project.title}
          </h1>

          <p className="text-lg sm:text-xl text-[#A8BBA8] font-medium max-w-3xl">
            {project.subtitle}
          </p>

          <p className="text-base sm:text-lg text-[#E8E8E3]/85 leading-relaxed max-w-3xl">
            {project.shortDescription}
          </p>

          {/* Links & Stack Bar */}
          <div className="flex flex-wrap items-center justify-between gap-6 pt-4">
            <ul
              aria-label={`${project.title} technology stack`}
              className="flex flex-wrap items-center gap-2.5"
            >
              {project.techStack.map((tech) => (
                <li key={tech}>
                  <BrandIcon name={tech} size={20} className="w-9 h-9" />
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4">
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors"
                >
                  <BrandIcon
                    name="GitHub"
                    size={15}
                    interactive={false}
                    tooltip={false}
                    className="!text-current"
                  />
                  <span>View Repository</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {demoHref && (
                <a
                  href={demoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] hover:text-[#A8BBA8] transition-colors"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Hero Interactive Technical Visualization */}
        <section aria-label="Interactive project technical preview" className="mb-16 min-h-[380px]">
          <ProjectVisualizer project={project} scrollProgress={0.72} interactive />
        </section>

        {/* Engineering Case Study Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-20 border-b border-[#2C3035]">
          <div className="lg:col-span-8 space-y-12">
            <section className="space-y-3">
              <h2 className="font-mono-tech text-xs text-[#A8BBA8]">01. Overview</h2>
              <p className="text-base text-[#E8E8E3]/88 leading-[1.8]">
                {project.detailedDescription}
              </p>
            </section>

            {(project.problemStatement || project.solution) && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#2C3035]">
                {project.problemStatement && (
                  <div className="space-y-3">
                    <h2 className="font-mono-tech text-xs text-[#A8BBA8]">02. Problem Statement</h2>
                    <p className="text-sm sm:text-base text-[#92979F] leading-relaxed">
                      {project.problemStatement}
                    </p>
                  </div>
                )}
                {project.solution && (
                  <div className="space-y-3">
                    <h2 className="font-mono-tech text-xs text-[#A8BBA8]">03. Solution Approach</h2>
                    <p className="text-sm sm:text-base text-[#E8E8E3]/88 leading-relaxed">
                      {project.solution}
                    </p>
                  </div>
                )}
              </section>
            )}

            {project.technicalArchitecture && (
              <section className="space-y-4 pt-8 border-t border-[#2C3035]">
                <h2 className="font-mono-tech text-xs text-[#A8BBA8]">04. Technical Architecture</h2>
                <div className="border border-[#2C3035] bg-[#191B1E] p-6 font-mono-tech text-xs sm:text-sm text-[#E8E8E3] leading-relaxed">
                  {project.technicalArchitecture}
                </div>
              </section>
            )}

            {project.contribution && (
              <section className="space-y-3 pt-8 border-t border-[#2C3035]">
                <h2 className="font-mono-tech text-xs text-[#A8BBA8]">05. My Contribution</h2>
                <p className="text-sm sm:text-base text-[#E8E8E3]/88 leading-relaxed">
                  {project.contribution}
                </p>
              </section>
            )}

            {project.challenges.length > 0 && (
              <section className="space-y-4 pt-8 border-t border-[#2C3035]">
                <h2 className="font-mono-tech text-xs text-[#A8BBA8]">
                  06. Engineering Challenges &amp; Learnings
                </h2>
                <ul className="space-y-3">
                  {project.challenges.map((item, idx) => (
                    <li key={idx} className="flex gap-3 text-sm sm:text-base text-[#92979F] leading-relaxed">
                      <span className="font-mono-tech text-xs text-[#A8BBA8] pt-1">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Uploaded Screenshots (if added via Admin CMS) */}
            {project.screenshots.length > 0 && (
              <section className="space-y-5 pt-8 border-t border-[#2C3035]">
                <h2 className="font-mono-tech text-xs text-[#A8BBA8]">07. Project Media</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {project.screenshots.map((shot, idx) => {
                    const safeShot = sanitizeUrl(shot);
                    if (!safeShot) return null;
                    return (
                      <figure key={idx} className="border border-[#2C3035] bg-[#191B1E] overflow-hidden">
                        <img
                          src={safeShot}
                          alt={`${project.title} visual ${idx + 1}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-56 object-cover"
                        />
                      </figure>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Sidebar: Key Features, Stack, Verified Outcomes */}
          <aside className="lg:col-span-4 space-y-10">
            <div className="border border-[#2C3035] bg-[#191B1E] p-6 space-y-6">
              <div>
                <h3 className="font-mono-tech text-xs text-[#A8BBA8] mb-3.5">Technology Stack</h3>
                <ul
                  aria-label={`${project.title} technologies`}
                  className="flex flex-wrap items-center gap-3"
                >
                  {project.techStack.map((tech) => (
                    <li key={tech}>
                      <BrandIcon name={tech} size={22} className="w-10 h-10" />
                    </li>
                  ))}
                </ul>
              </div>

              {project.features.length > 0 && (
                <div className="pt-5 border-t border-[#2C3035]">
                  <h3 className="font-mono-tech text-xs text-[#A8BBA8] mb-3">Core Capabilities</h3>
                  <ul className="space-y-2.5 text-sm text-[#92979F]">
                    {project.features.map((feat, i) => (
                      <li key={i} className="flex gap-2.5 leading-relaxed">
                        <span className="font-mono-tech text-xs text-[#A8BBA8]">0{i + 1}</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.outcomes.length > 0 && (
                <div className="pt-5 border-t border-[#2C3035]">
                  <h3 className="font-mono-tech text-xs text-[#A8BBA8] mb-3">Verified Outcomes</h3>
                  <ul className="space-y-2 text-sm text-[#E8E8E3]/88 leading-relaxed">
                    {project.outcomes.map((out, i) => (
                      <li key={i}>{out}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Previous / Next Case Study Navigation */}
        <nav
          aria-label="Adjacent case studies"
          className="pt-12 grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          <div>
            {prevProject && (
              <Link
                to={`/projects/${prevProject.slug}`}
                className="group block border border-[#2C3035] bg-[#191B1E] p-6 hover:border-[#A8BBA8] transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#92979F] mb-2">
                  <ArrowLeft className="w-3.5 h-3.5 text-[#A8BBA8]" aria-hidden="true" />
                  <span>Previous Project</span>
                </span>
                <p className="font-display text-xl font-semibold text-[#E8E8E3] group-hover:text-[#A8BBA8] transition-colors">
                  {prevProject.title}
                </p>
              </Link>
            )}
          </div>
          <div>
            {nextProject && (
              <Link
                to={`/projects/${nextProject.slug}`}
                className="group block border border-[#2C3035] bg-[#191B1E] p-6 text-left sm:text-right hover:border-[#A8BBA8] transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#92979F] mb-2">
                  <span>Next Project</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#A8BBA8]" aria-hidden="true" />
                </span>
                <p className="font-display text-xl font-semibold text-[#E8E8E3] group-hover:text-[#A8BBA8] transition-colors">
                  {nextProject.title}
                </p>
              </Link>
            )}
          </div>
        </nav>
      </main>

      <ResumeModal
        open={resumeOpen}
        resumeUrl={data.profile.resumeUrl}
        ownerName={data.profile.name}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}
