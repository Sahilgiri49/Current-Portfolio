import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Info, Send } from 'lucide-react';
import { gsap, usePrefersReducedMotion } from '../../lib/motion/gsap';
import { contactSubmissionSchema, sanitizeUrl } from '../../lib/validation/schemas';
import {
  EMAILJS_ENDPOINT,
  PUBLIC_EMAILJS_CONFIG,
  buildAutoReplyPayload,
  buildContactNotificationPayload,
} from '../../lib/email/emailjs';
import { saveContactMessageToFirestore } from '../../lib/firebase/portfolioService';
import type { ProfileData, SocialLinkItem } from '../../types/portfolio';
import { BrandIcon } from '../ui/BrandIcon';

interface ContactSectionProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  onOpenResume: () => void;
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'config_needed'; message: string; archivedToDb: boolean }
  | { status: 'error'; message: string };

export function ContactSection({ profile, socialLinks, onOpenResume }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });
  const [emailJsConfigured, setEmailJsConfigured] = useState<boolean | null>(null);
  const lastSubmittedHashRef = useRef<string>('');

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((json: { emailJsConfigured?: boolean }) => {
        if (active && typeof json.emailJsConfigured === 'boolean') {
          setEmailJsConfigured(json.emailJsConfigured);
        }
      })
      .catch(() => {
        // Ignore non-critical capability check errors
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Controlled closing scale & position transition
      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { scale: 0.96, y: 34 },
          {
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              end: 'top 38%',
              scrub: 0.8,
            },
          }
        );
      }

      // Expanding text-mask reveal for closing heading
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { yPercent: 40, opacity: 0.08 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // Sequential form field introduction (never blocks focus or interaction)
      const fields = section.querySelectorAll('.contact-field-seq');
      if (fields.length > 0) {
        gsap.fromTo(
          fields,
          { y: 18, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.07,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 72%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // Closing SG. wordmark reveal
      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { yPercent: 35, opacity: 0.15 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: wordmarkRef.current,
              start: 'top 94%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitState.status === 'submitting') return;

    const validation = contactSubmissionSchema.safeParse({
      name,
      email,
      message,
      website,
    });

    if (!validation.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setSubmitState({ status: 'idle' });
      return;
    }

    const submissionKey = `${name.trim()}|${email.trim().toLowerCase()}|${message.trim()}`;
    if (submissionKey === lastSubmittedHashRef.current) {
      setSubmitState({
        status: 'error',
        message: 'You already submitted this message. Edit the text if you need to send a follow-up.',
      });
      return;
    }

    setFieldErrors({});
    setSubmitState({ status: 'submitting' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });

      const body = (await res.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        error?: string;
        submittedAt?: string;
      };

      if (res.ok && body.ok && body.code === 'BROWSER_DISPATCH_READY') {
        const contactPayload = buildContactNotificationPayload(PUBLIC_EMAILJS_CONFIG, {
          name: validation.data.name,
          email: validation.data.email,
          message: validation.data.message,
          submittedAt: body.submittedAt,
        });

        const emailRes = await fetch(EMAILJS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(contactPayload),
        });

        if (!emailRes.ok) {
          const detail = await emailRes.text().catch(() => '');
          const archived = await saveContactMessageToFirestore({
            name: validation.data.name,
            email: validation.data.email,
            message: validation.data.message,
            deliveryChannel: 'firestore-inbox-emailjs-fallback',
          });
          const isStrictMode = emailRes.status === 403 && /private key|strict/i.test(detail);
          setSubmitState(
            isStrictMode
              ? {
                  status: 'config_needed',
                  archivedToDb: archived,
                  message:
                    'EmailJS Strict Mode requires EMAILJS_PRIVATE_KEY in server Secrets (or disabling private-key-only mode in EmailJS Account Security).',
                }
              : {
                  status: 'error',
                  message:
                    'Email delivery could not be completed right now. Please try again or email sahilgiri59902@gmail.com directly.',
                }
          );
          return;
        }

        let autoReplySent = false;
        const autoReplyPayload = buildAutoReplyPayload(PUBLIC_EMAILJS_CONFIG, {
          name: validation.data.name,
          email: validation.data.email,
          message: validation.data.message,
          submittedAt: body.submittedAt,
        });

        if (autoReplyPayload) {
          try {
            const replyRes = await fetch(EMAILJS_ENDPOINT, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(autoReplyPayload),
            });
            autoReplySent = replyRes.ok;
          } catch {
            // Auto-reply failure is non-fatal when primary inquiry was delivered
          }
        }

        lastSubmittedHashRef.current = submissionKey;
        await saveContactMessageToFirestore({
          name: validation.data.name,
          email: validation.data.email,
          message: validation.data.message,
          deliveryChannel: 'emailjs-browser+firestore',
        });
        setSubmitState({
          status: 'success',
          message: autoReplySent
            ? 'Your message has been delivered to Sahil Giri, and a confirmation email is on its way.'
            : 'Your message has been delivered to Sahil Giri.',
        });
        setName('');
        setEmail('');
        setMessage('');
        return;
      }

      if (res.ok && body.ok) {
        lastSubmittedHashRef.current = submissionKey;
        await saveContactMessageToFirestore({
          name: validation.data.name,
          email: validation.data.email,
          message: validation.data.message,
          deliveryChannel: 'emailjs+firestore',
        });
        setSubmitState({
          status: 'success',
          message: body.message || 'Your message has been delivered.',
        });
        setName('');
        setEmail('');
        setMessage('');
        return;
      }

      if (body.code === 'EMAILJS_NOT_CONFIGURED') {
        const archived = await saveContactMessageToFirestore({
          name: validation.data.name,
          email: validation.data.email,
          message: validation.data.message,
          deliveryChannel: 'firestore-inbox-pending-emailjs',
        });
        setSubmitState({
          status: 'config_needed',
          archivedToDb: archived,
          message:
            body.error ||
            'EmailJS credentials are not yet configured on this server. No email was dispatched.',
        });
        return;
      }

      setSubmitState({
        status: 'error',
        message: body.error || 'Could not deliver your message. Please try again.',
      });
    } catch {
      setSubmitState({
        status: 'error',
        message: 'Network interruption while contacting the server. Please try again.',
      });
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative pt-24 sm:pt-32 lg:pt-36 pb-12"
    >
      <div ref={frameRef} className="max-w-[1360px] mx-auto px-5 sm:px-8 will-change-transform">
        {/* Top Index */}
        <div className="flex items-baseline justify-between gap-4 pb-8 mb-14 border-b border-[#2C3035]">
          <div className="flex items-baseline gap-3">
            <span className="font-mono-tech text-xs text-[#A8BBA8]">07.</span>
            <span className="font-mono-tech text-xs text-[#92979F]">Contact</span>
          </div>
          <span className="font-mono-tech text-xs text-[#92979F]">{profile.location}</span>
        </div>

        {/* Oversized Closing Headline */}
        <div className="mask-line mb-14 max-w-4xl">
          <h2
            id="contact-heading"
            ref={headingRef}
            className="font-display font-bold text-closing-display text-[#E8E8E3]"
          >
            Let’s build something <span className="text-[#A8BBA8]">meaningful.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pb-20 border-b border-[#2C3035]">
          {/* Left Column: Direct Channels & Resume Access */}
          <div className="lg:col-span-5 space-y-10">
            <p className="text-base text-[#92979F] leading-relaxed max-w-md">
              Open to backend engineering internships, collaborative software builds, and technical
              discussions around Python APIs, applied AI, and cloud infrastructure.
            </p>

            <div className="space-y-6 pt-5 border-t border-[#2C3035]">
              <div className="space-y-3">
                <p className="font-mono-tech text-xs text-[#92979F]">Direct Channels</p>
                <nav
                  aria-label="Social media and direct contact links"
                  className="flex flex-wrap items-center gap-2 -ml-2"
                >
                  {socialLinks.map((link) => {
                    const href = sanitizeUrl(link.url);
                    if (!href) return null;
                    return (
                      <BrandIcon
                        key={link.id}
                        name={link.platform}
                        sublabel={link.label}
                        href={href}
                        size={22}
                        ariaLabel={`${link.platform} — ${link.label}`}
                        className="w-11 h-11"
                      />
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#2C3035]/70 space-y-1">
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="group w-full flex items-center justify-between py-3 text-left text-sm text-[#E8E8E3] hover:text-[#A8BBA8] transition-colors cursor-pointer min-h-[44px]"
                >
                  <div>
                    <span className="block font-medium">Resume (PDF)</span>
                    <span className="block font-mono-tech text-xs text-[#92979F]">
                      View or download verified engineering resume
                    </span>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#92979F] group-hover:text-[#A8BBA8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label="Send a message to Sahil Giri"
              className="border border-[#2C3035] bg-[#191B1E] p-6 sm:p-8 lg:p-10 space-y-6"
            >
              {emailJsConfigured === false && (
                <div className="flex items-start gap-3 p-4 border border-[#2C3035] bg-[#101112] text-xs text-[#92979F]">
                  <Info className="w-4 h-4 text-[#A8BBA8] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    EmailJS server credentials are not configured yet in this environment.
                    Submissions validate normally and archive to the admin inbox if Firestore is
                    active, without simulating email delivery.
                  </p>
                </div>
              )}

              {/* Honeypot anti-spam trap (hidden from real users) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="contact-field-seq space-y-2">
                  <label htmlFor="contact-name" className="block font-mono-tech text-xs text-[#92979F]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="w-full px-4 py-3 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3] placeholder:text-[#5C616A] focus:border-[#A8BBA8] focus:outline-none transition-colors"
                  />
                  {fieldErrors.name && (
                    <p role="alert" className="text-xs text-[#E5989B]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="contact-field-seq space-y-2">
                  <label htmlFor="contact-email" className="block font-mono-tech text-xs text-[#92979F]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full px-4 py-3 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3] placeholder:text-[#5C616A] focus:border-[#A8BBA8] focus:outline-none transition-colors"
                  />
                  {fieldErrors.email && (
                    <p role="alert" className="text-xs text-[#E5989B]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="contact-field-seq space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="contact-message" className="block font-mono-tech text-xs text-[#92979F]">
                    Message
                  </label>
                  <span className="font-mono-tech text-[11px] text-[#5C616A]">
                    {message.length} / 3000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about the opportunity or engineering topic..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="w-full px-4 py-3 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3] placeholder:text-[#5C616A] focus:border-[#A8BBA8] focus:outline-none transition-colors resize-y"
                />
                {fieldErrors.message && (
                  <p role="alert" className="text-xs text-[#E5989B]">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {/* Honest Delivery States (Never faked!) */}
              {submitState.status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-3 p-4 border border-[#A8BBA8]/60 bg-[#141715] text-sm text-[#E8E8E3]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#A8BBA8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitState.message}</span>
                </div>
              )}

              {submitState.status === 'config_needed' && (
                <div
                  role="status"
                  className="flex items-start gap-3 p-4 border border-[#D4B483]/50 bg-[#1B1914] text-sm text-[#E8E8E3]"
                >
                  <Info className="w-4 h-4 text-[#D4B483] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p>{submitState.message}</p>
                    {submitState.archivedToDb && (
                      <p className="text-xs text-[#92979F]">
                        Your inquiry was safely saved to the portfolio inbox for review once EmailJS
                        is configured.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {submitState.status === 'error' && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 border border-[#E5989B]/50 bg-[#1F1517] text-sm text-[#E8E8E3]"
                >
                  <AlertCircle className="w-4 h-4 text-[#E5989B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitState.message}</span>
                </div>
              )}

              <div className="contact-field-seq pt-2">
                <button
                  type="submit"
                  disabled={submitState.status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-55 transition-colors cursor-pointer min-h-[44px]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitState.status === 'submitting' ? 'Sending Message...' : 'Send Message'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Closing SG. Wordmark Reveal & Quiet Footer */}
        <footer className="pt-14 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
          <div className="mask-line">
            <div
              ref={wordmarkRef}
              className="font-display font-bold text-6xl sm:text-7xl lg:text-8xl tracking-tighter text-[#E8E8E3] leading-none select-none"
            >
              SG<span className="text-[#A8BBA8]">.</span>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-xs text-[#92979F] font-mono-tech">
            <p>{profile.name} · {profile.brandTagline}</p>
            <p>© {new Date().getFullYear()} Sahil Giri · Built in Pune, India</p>
          </div>
        </footer>
      </div>
    </section>
  );
}
