import { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { sanitizeUrl } from '../../lib/validation/schemas';

interface ResumeModalProps {
  open: boolean;
  resumeUrl: string;
  ownerName: string;
  onClose: () => void;
}

export function ResumeModal({ open, resumeUrl, ownerName, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const safeResume = sanitizeUrl(resumeUrl) || '/assets/aistudio/Sahil_Giri_2027_974e43c3.pdf';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 bg-[#101112]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[88vh] bg-[#191B1E] border border-[#2C3035] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#2C3035]">
          <div>
            <h2 id="resume-modal-title" className="font-display text-lg font-semibold text-[#E8E8E3]">
              {ownerName} — Resume
            </h2>
            <p className="font-mono-tech text-xs text-[#92979F]">
              Verified PDF Document
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={safeResume}
              download="Sahil_Giri_Resume.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
            <a
              href={safeResume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] transition-colors"
            >
              <span>Open Tab</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="w-9 h-9 flex items-center justify-center border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#101112] p-2 sm:p-4">
          <iframe
            src={safeResume}
            title={`${ownerName} Resume PDF`}
            className="w-full h-full border border-[#2C3035] bg-white"
          />
        </div>
      </div>
    </div>
  );
}
