import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { usePageMetadata } from '../hooks/usePageMetadata';
import { Navbar } from '../components/layout/Navbar';
import { HeroAboutShowcase } from '../components/sections/HeroAboutShowcase';
import { ProjectsSection } from '../components/sections/ProjectsSection';
import { SkillsSection } from '../components/sections/SkillsSection';
import { ExperienceSection } from '../components/sections/ExperienceSection';
import { EducationSection } from '../components/sections/EducationSection';
import { AchievementsSection } from '../components/sections/AchievementsSection';
import { ContactSection } from '../components/sections/ContactSection';
import { ResumeModal } from '../components/ui/ResumeModal';

export function HomePage() {
  const { data } = usePortfolioData();
  const [resumeOpen, setResumeOpen] = useState(false);
  const location = useLocation();

  usePageMetadata({
    title: data.siteSettings.siteTitle || 'Sahil Giri — Software Developer | Backend, AI & Cloud',
    description:
      data.siteSettings.metaDescription ||
      'Portfolio of Sahil Giri — Computer Engineering student and Software Developer building Python backend systems, AI workflows, and cloud software.',
  });

  // Support direct hash section links (excluding hidden #sahil handled at root router)
  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && hash !== 'sahil') {
      const el = document.getElementById(hash);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-[#101112] text-[#E8E8E3]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar resumeUrl={data.profile.resumeUrl} onOpenResume={() => setResumeOpen(true)} />

      <main id="main-content">
        <HeroAboutShowcase
          profile={data.profile}
          socialLinks={data.socialLinks}
          onOpenResume={() => setResumeOpen(true)}
        />
        <ProjectsSection projects={data.projects} />
        <SkillsSection categories={data.skillCategories} skills={data.skills} />
        <ExperienceSection experiences={data.experiences} />
        <EducationSection education={data.education} />
        <AchievementsSection
          achievements={data.achievements}
          certificates={data.certificates}
        />
        <ContactSection
          profile={data.profile}
          socialLinks={data.socialLinks}
          onOpenResume={() => setResumeOpen(true)}
        />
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
