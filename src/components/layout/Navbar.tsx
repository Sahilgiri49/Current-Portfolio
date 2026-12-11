import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  resumeUrl: string;
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

export function Navbar({ onOpenResume }: NavbarProps) {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(ratio);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome) return;
    const ids = ['home', 'about', 'projects', 'skills', 'experience', 'education', 'achievements', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSectionClick = (sectionId: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        target?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          scrolled || mobileOpen
            ? 'bg-[#101112]/95 backdrop-blur-md border-b border-[#2C3035]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Minimal SG. wordmark */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Sahil Giri — Home"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#E8E8E3] whitespace-nowrap shrink-0 hover:text-[#A8BBA8] transition-colors"
          >
            SG<span className="text-[#A8BBA8]">.</span>
          </Link>

          {/* Zone 2: Refined single-line text navigation (zero pills, zero admin link) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#92979F]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                isHome &&
                (activeSection === item.id ||
                  (item.id === 'projects' && location.pathname.startsWith('/projects')));
              return (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionClick(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`editorial-link whitespace-nowrap shrink-0 py-1 transition-colors duration-150 ${
                    isActive ? 'text-[#E8E8E3]' : 'text-[#92979F] hover:text-[#E8E8E3]'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (Resume) + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenResume}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] hover:text-[#A8BBA8] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#E8E8E3] border border-[#2C3035] hover:border-[#A8BBA8] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Thin compositor-only scroll progress indicator */}
        <div
          aria-hidden="true"
          className="h-[1px] w-full bg-[#A8BBA8]/75 origin-left pointer-events-none"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </header>

      {/* Mobile Navigation Drawer — rendered as sibling of header so backdrop-filter cannot trap fixed viewport height */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden fixed inset-x-0 top-[57px] bottom-0 z-50 bg-[#101112] px-5 py-6 flex flex-col justify-between overflow-y-auto"
        >
          <div>
            <ul className="flex flex-col divide-y divide-[#2C3035]/70">
              <li>
                <a
                  href="/#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionClick('home');
                  }}
                  className="flex items-center justify-between py-3.5 text-base font-medium text-[#E8E8E3] min-h-[44px]"
                >
                  <span>Home</span>
                  <span className="font-mono-tech text-xs text-[#92979F]">00</span>
                </a>
              </li>
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`/#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionClick(item.id);
                    }}
                    className="flex items-center justify-between py-3.5 text-base font-medium text-[#E8E8E3] hover:text-[#A8BBA8] min-h-[44px]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono-tech text-xs text-[#92979F]">
                      0{idx + 1}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-6 mt-3 border-t border-[#2C3035]">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenResume();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors min-h-[44px] cursor-pointer"
              >
                <span>View Resume</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#2C3035]/60 font-mono-tech text-xs text-[#92979F] flex items-center justify-between">
            <span>Sahil Giri</span>
            <span>Pune, Maharashtra, India</span>
          </div>
        </nav>
      )}
    </>
  );
}
