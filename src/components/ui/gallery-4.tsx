'use client';

import * as React from 'react';
import { ExternalLink, FileText, ZoomIn } from 'lucide-react';
import { cn } from '../../lib/utils';
import { sanitizeUrl } from '../../lib/validation/schemas';
import { Badge } from './badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from './dialog';
import { getBentoContainerClass, getBentoTileLayout } from './galleryLayout';

export interface GalleryPhotoItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  date?: string;
  bio: string;
  src?: string;
  pdfUrl?: string;
  credentialId?: string;
  verificationUrl?: string;
}

export interface GalleryBlockProps {
  items: GalleryPhotoItem[];
  className?: string;
}

/**
 * Bento photo gallery adapted from shadcn `gallery-4`:
 * - Displays each photo in monochrome grayscale at rest with its default heading always visible.
 * - Transitions smoothly to full color with subtle scale zoom, ZoomIn affordance, and bio reveal on hover/focus.
 * - Opens a full-color Radix Dialog lightbox on click/tap with full bio, metadata, and optional verification link.
 */
export default function GalleryBlock({ items, className }: GalleryBlockProps) {
  const [active, setActive] = React.useState<GalleryPhotoItem | null>(null);
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});

  if (items.length === 0) {
    return null;
  }

  const containerClass = getBentoContainerClass(items.length);

  return (
    <div className={cn('w-full', className)}>
      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <div className={containerClass} data-testid="achievements-bento-grid">
          {items.map((item, index) => {
            const tile = getBentoTileLayout(index, items.length);
            const imgSrc = sanitizeUrl(item.src ?? '');
            const showImg = Boolean(imgSrc && !failedImages[item.id]);
            const indexLabel = String(index + 1).padStart(2, '0');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item)}
                aria-label={`${item.title} — ${item.subtitle}. Click to inspect full photo and details`}
                className={cn(
                  'ach-bento-tile group relative flex flex-col justify-end overflow-hidden border border-[#2C3035] bg-[#191B1E] text-left cursor-pointer transition-colors duration-300 hover:border-[#A8BBA8]/60 focus-visible:border-[#A8BBA8] focus-visible:outline-none',
                  tile.gridClass
                )}
              >
                {/* Photo layer: grayscale at rest -> full color + subtle zoom on hover/focus */}
                {showImg ? (
                  <img
                    src={imgSrc}
                    alt={`${item.title} — ${item.subtitle}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) =>
                        prev[item.id] ? prev : { ...prev, [item.id]: true }
                      )
                    }
                    className="ach-photo-media absolute inset-0 size-full object-cover object-center grayscale brightness-[0.82] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grayscale-0 group-hover:brightness-95 group-hover:scale-[1.04] group-focus-visible:grayscale-0 group-focus-visible:brightness-95 group-focus-visible:scale-[1.04] will-change-transform"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#191B1E] via-[#15171A] to-[#101112]"
                  />
                )}

                {/* Editorial contrast scrim: keeps default heading legible and deepens cleanly on hover for bio */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101112]/92 via-[#101112]/42 to-[#101112]/15 transition-opacity duration-400 group-hover:opacity-0 group-focus-visible:opacity-0"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101112]/96 via-[#101112]/74 to-[#101112]/28 opacity-0 transition-opacity duration-400 group-hover:opacity-100 group-focus-visible:opacity-100"
                />

                {/* Top-left subtle index badge & top-right ZoomIn affordance (gallery-4 signature) */}
                <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[11px] tracking-wide text-[#E8E8E3]/85 bg-[#101112]/70 backdrop-blur-sm border border-[#2C3035]/90 px-2 py-0.5">
                    <span className="text-[#A8BBA8]">{indexLabel}</span>
                    {item.date ? ` · ${item.date}` : ''}
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center border border-[#2C3035] bg-[#101112]/85 text-[#E8E8E3] backdrop-blur-sm opacity-0 translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:translate-y-0 group-hover:border-[#A8BBA8]/70 group-hover:text-[#A8BBA8] group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
                  >
                    <ZoomIn className="size-4" />
                  </span>
                </div>

                {/* Foreground overlay: Heading always visible by default; Bio smoothly revealed on hover/focus */}
                <div className="relative z-10 w-full p-5 sm:p-6">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#A8BBA8] mb-1.5">
                    {item.category}
                  </p>

                  <h3
                    className={cn(
                      'font-display font-semibold tracking-tight text-[#E8E8E3] transition-colors duration-300 group-hover:text-white',
                      tile.isFeatured
                        ? 'text-xl sm:text-2xl lg:text-[1.7rem] leading-tight'
                        : tile.isWide
                          ? 'text-lg sm:text-xl leading-snug'
                          : 'text-base sm:text-lg leading-snug'
                    )}
                  >
                    {item.title}
                  </h3>

                  {/* Smooth CSS grid-row expansion revealing bio on hover / keyboard focus */}
                  <div className="ach-bio-reveal grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
                    <div className="overflow-hidden">
                      <div className="pt-2.5 space-y-1.5 border-t border-[#E8E8E3]/15 mt-2.5">
                        <p className="font-mono-tech text-[11px] text-[#A8BBA8]">
                          {item.subtitle}
                        </p>
                        <p
                          className={cn(
                            'text-xs sm:text-[13px] text-[#E8E8E3]/90 leading-relaxed',
                            tile.isFeatured ? 'line-clamp-4' : 'line-clamp-3'
                          )}
                        >
                          {item.bio}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lightbox Dialog Modal */}
        <DialogContent className="overflow-hidden p-0 sm:max-w-3xl gap-0">
          {active && (() => {
            const activeImg = sanitizeUrl(active.src ?? '');
            const activePdf = sanitizeUrl(active.pdfUrl ?? '');
            const activeVerify = sanitizeUrl(active.verificationUrl ?? '');

            return (
              <>
                {activeImg ? (
                  <div className="relative w-full max-h-[58vh] overflow-hidden bg-[#101112] border-b border-[#2C3035] flex items-center justify-center">
                    <img
                      src={activeImg}
                      alt={`${active.title} — ${active.subtitle}`}
                      referrerPolicy="no-referrer"
                      className="max-h-[58vh] w-full object-contain bg-[#101112]"
                    />
                  </div>
                ) : activePdf ? (
                  <div className="w-full h-[54vh] bg-[#101112] border-b border-[#2C3035]">
                    <iframe
                      src={activePdf}
                      title={`${active.title} PDF`}
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : null}

                <div className="p-6 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge variant="secondary">{active.category}</Badge>
                    {active.date && (
                      <span className="font-mono-tech text-xs text-[#A8BBA8]">
                        {active.date}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <DialogTitle className="text-xl sm:text-2xl">
                      {active.title}
                    </DialogTitle>
                    <p className="font-mono-tech text-xs text-[#92979F]">
                      {active.subtitle}
                    </p>
                  </div>

                  <DialogDescription className="text-sm text-[#E8E8E3]/85 leading-relaxed">
                    {active.bio}
                  </DialogDescription>

                  {(active.credentialId || activeVerify || (activeImg && activePdf)) && (
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#2C3035]">
                      {active.credentialId ? (
                        <span className="font-mono-tech text-xs text-[#92979F]">
                          Credential ID:{' '}
                          <span className="text-[#E8E8E3]">
                            {active.credentialId}
                          </span>
                        </span>
                      ) : (
                        <span />
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        {activeImg && activePdf && (
                          <a
                            href={activePdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] hover:text-[#A8BBA8] transition-colors"
                          >
                            <FileText className="size-3.5" aria-hidden="true" />
                            <span>Open PDF</span>
                          </a>
                        )}
                        {activeVerify && (
                          <a
                            href={activeVerify}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] hover:text-[#A8BBA8] transition-colors"
                          >
                            <span>Verify Credential</span>
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
