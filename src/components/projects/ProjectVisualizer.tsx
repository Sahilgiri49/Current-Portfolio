import { useState } from 'react';
import type { ProjectItem } from '../../types/portfolio';
import { sanitizeUrl } from '../../lib/validation/schemas';

interface ProjectVisualizerProps {
  project: ProjectItem;
  scrollProgress?: number; // 0..1 continuous scroll progress within active slide
  interactive?: boolean;
}

function ThermoFusionVisual({ progress }: { progress: number }) {
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const ratio = manualOverride !== null ? manualOverride : Math.min(1, Math.max(0.15, progress));

  // Conceptual 12x7 thermal heatfield cells
  const cols = 12;
  const rows = 7;

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#131518] border border-[#2C3035] p-5 sm:p-6">
      <div className="flex items-center justify-between text-xs font-mono-tech text-[#92979F] pb-3 border-b border-[#2C3035]">
        <span>Conceptual Pipeline · PhysicsAwareUNet</span>
        <span className="text-[#A8BBA8]">
          SR Resolve {Math.round(ratio * 100)}%
        </span>
      </div>

      {/* Dual-resolution thermal transformation visual */}
      <div className="relative my-4 flex-1 min-h-[210px] border border-[#2C3035] bg-[#101112] overflow-hidden">
        {/* Base Coarse Low-Resolution Thermal Field */}
        <svg viewBox="0 0 360 210" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const dist = Math.hypot(c - 5.5, r - 3.2);
              const heat = Math.max(0, 1 - dist / 6.2);
              const fill =
                heat > 0.72
                  ? '#C47B5B'
                  : heat > 0.45
                    ? '#7D6857'
                    : heat > 0.25
                      ? '#3A4649'
                      : '#1C2227';
              return (
                <rect
                  key={`${r}-${c}`}
                  x={c * 30}
                  y={r * 30}
                  width="29"
                  height="29"
                  fill={fill}
                  opacity="0.92"
                />
              );
            })
          )}
        </svg>

        {/* Enhanced High-Resolution Thermal Contour Field revealed by scroll/slider */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${Math.round((1 - ratio) * 100)}% 0 0)` }}
        >
          <svg viewBox="0 0 360 210" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="thermalHighRes" cx="48%" cy="48%" r="54%">
                <stop offset="0%" stopColor="#E8C69A" />
                <stop offset="28%" stopColor="#C97E5B" />
                <stop offset="56%" stopColor="#6D7A6F" />
                <stop offset="82%" stopColor="#2A363B" />
                <stop offset="100%" stopColor="#14181D" />
              </radialGradient>
            </defs>
            <rect width="360" height="210" fill="url(#thermalHighRes)" />
            {/* Precision thermal contour isolines + optical structural edges */}
            <ellipse cx="172" cy="100" rx="116" ry="72" stroke="#E8E8E3" strokeOpacity="0.22" strokeWidth="1" fill="none" />
            <ellipse cx="172" cy="100" rx="82" ry="50" stroke="#E8E8E3" strokeOpacity="0.35" strokeWidth="1" fill="none" />
            <ellipse cx="172" cy="100" rx="46" ry="28" stroke="#E8E8E3" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
            <path d="M24 176 L112 122 L218 134 L336 62" stroke="#A8BBA8" strokeOpacity="0.48" strokeWidth="1.2" fill="none" />
            <path d="M56 32 L162 84 L298 48" stroke="#E8E8E3" strokeOpacity="0.28" strokeWidth="1" fill="none" />
          </svg>
        </div>

        {/* Sweep divider line */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[1.5px] bg-[#A8BBA8]"
          style={{ left: `${ratio * 100}%` }}
        />

        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#101112]/85 border border-[#2C3035] font-mono-tech text-[10px] text-[#E8E8E3]">
          Enhanced Thermal
        </div>
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#101112]/85 border border-[#2C3035] font-mono-tech text-[10px] text-[#92979F]">
          Low-Res Raster
        </div>
      </div>

      {/* Controls + Verified Resume Evaluation Metrics Pipeline */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <label htmlFor="thermo-slider" className="font-mono-tech text-[11px] text-[#92979F] whitespace-nowrap">
            Inspect SR
          </label>
          <input
            id="thermo-slider"
            type="range"
            min={0}
            max={100}
            value={Math.round(ratio * 100)}
            onChange={(e) => setManualOverride(Number(e.target.value) / 100)}
            aria-label="Adjust thermal super-resolution comparison"
            className="w-full accent-[#A8BBA8] cursor-pointer"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#92979F] pt-2 border-t border-[#2C3035]/70">
          <span>Rasterio → PyTorch → FastAPI</span>
          <span className="text-[#E8E8E3]">Metrics: PSNR · SSIM · RMSE</span>
        </div>
      </div>
    </div>
  );
}

function SecureVaultVisual({ progress }: { progress: number }) {
  const activeStep = Math.min(3, Math.max(0, Math.floor(progress * 4)));
  const stages = [
    { index: '01', label: 'Client Payload', detail: 'Browser file buffer prepared locally' },
    { index: '02', label: 'Client Encryption', detail: 'Encrypted prior to network transfer' },
    { index: '03', label: 'IPFS / Pinata', detail: 'Distributed pinning yields content CID' },
    { index: '04', label: 'Polygon Amoy', detail: 'Web3 testnet CID content reference' },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#131518] border border-[#2C3035] p-5 sm:p-6">
      <div className="flex items-center justify-between text-xs font-mono-tech text-[#92979F] pb-3 border-b border-[#2C3035]">
        <span>Conceptual Architecture · Decentralized Storage</span>
        <span className="text-[#A8BBA8]">Stage 0{activeStep + 1} / 04</span>
      </div>

      <div className="my-5 flex-1 flex flex-col justify-center space-y-3">
        {stages.map((stage, idx) => {
          const isReached = idx <= activeStep;
          const isCurrent = idx === activeStep;
          return (
            <div
              key={stage.index}
              className={`flex items-center justify-between gap-4 px-4 py-3 border transition-colors duration-200 ${
                isCurrent
                  ? 'border-[#A8BBA8] bg-[#191B1E]'
                  : isReached
                    ? 'border-[#2C3035] bg-[#141619]'
                    : 'border-[#2C3035]/50 bg-[#101112] opacity-60'
              }`}
            >
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="font-mono-tech text-xs text-[#A8BBA8] shrink-0">
                  {stage.index}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#E8E8E3] truncate">{stage.label}</p>
                  <p className="text-xs text-[#92979F] truncate">{stage.detail}</p>
                </div>
              </div>
              <span className="font-mono-tech text-[10px] text-[#92979F] shrink-0">
                {isCurrent ? 'Active' : isReached ? 'Linked' : 'Queued'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#92979F] pt-2 border-t border-[#2C3035]/70">
        <span>Experimental Web3 Prototype</span>
        <span className="text-[#E8E8E3]">Polygon Amoy · Pinata · IPFS</span>
      </div>
    </div>
  );
}

function FloatChatVisual({ progress }: { progress: number }) {
  const showQueryView = progress > 0.48;
  const [viewMode, setViewMode] = useState<'auto' | 'profile' | 'query'>('auto');
  const effectiveQuery = viewMode === 'auto' ? showQueryView : viewMode === 'query';

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#131518] border border-[#2C3035] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 text-xs font-mono-tech text-[#92979F] pb-3 border-b border-[#2C3035]">
        <span>Conceptual Workflow · ARGO Ocean Data</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMode('profile')}
            className={`px-2 py-0.5 text-[11px] border cursor-pointer transition-colors ${
              !effectiveQuery
                ? 'border-[#A8BBA8] text-[#E8E8E3] bg-[#191B1E]'
                : 'border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3]'
            }`}
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => setViewMode('query')}
            className={`px-2 py-0.5 text-[11px] border cursor-pointer transition-colors ${
              effectiveQuery
                ? 'border-[#A8BBA8] text-[#E8E8E3] bg-[#191B1E]'
                : 'border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3]'
            }`}
          >
            Query
          </button>
        </div>
      </div>

      <div className="relative my-4 flex-1 min-h-[210px] border border-[#2C3035] bg-[#101112] p-4 flex flex-col justify-between">
        {!effectiveQuery ? (
          <>
            <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#92979F]">
              <span>ARGO Float Depth vs. Temperature Curve</span>
              <span className="text-[#A8BBA8]">0m — 1000m</span>
            </div>
            <svg viewBox="0 0 340 140" className="w-full h-36 my-2" fill="none">
              <line x1="36" y1="14" x2="36" y2="122" stroke="#2C3035" strokeWidth="1" />
              <line x1="36" y1="122" x2="324" y2="122" stroke="#2C3035" strokeWidth="1" />
              <line x1="36" y1="50" x2="324" y2="50" stroke="#2C3035" strokeDasharray="3 3" strokeOpacity="0.6" />
              <line x1="36" y1="86" x2="324" y2="86" stroke="#2C3035" strokeDasharray="3 3" strokeOpacity="0.6" />
              <path
                d="M44 26 C96 28, 128 42, 168 68 C210 95, 256 106, 316 112"
                stroke="#A8BBA8"
                strokeWidth="2"
              />
              <circle cx="44" cy="26" r="3" fill="#E8E8E3" />
              <circle cx="168" cy="68" r="3.5" fill="#A8BBA8" />
              <circle cx="316" cy="112" r="3" fill="#E8E8E3" />
              <text x="6" y="24" fill="#92979F" fontSize="9" fontFamily="JetBrains Mono">0m</text>
              <text x="2" y="122" fill="#92979F" fontSize="9" fontFamily="JetBrains Mono">1km</text>
              <text x="242" y="136" fill="#92979F" fontSize="9" fontFamily="JetBrains Mono">Thermocline</text>
            </svg>
            <p className="text-xs text-[#92979F]">
              Illustrative depth profile showing Argopy + Pandas scientific filtering output.
            </p>
          </>
        ) : (
          <div className="space-y-3 my-auto">
            <div className="border border-[#2C3035] bg-[#191B1E] p-3">
              <p className="font-mono-tech text-[10px] text-[#92979F] mb-1">Natural-Language Prompt</p>
              <p className="text-xs text-[#E8E8E3]">
                “Explore ARGO temperature and salinity profiles in the Indian Ocean down to 500m.”
              </p>
            </div>
            <div className="border border-[#A8BBA8]/45 bg-[#141715] p-3 font-mono-tech text-[11px] space-y-1">
              <p className="text-[#A8BBA8]">Gemini Parameter Extraction</p>
              <p className="text-[#E8E8E3]">region: indian_ocean · depth: [0, 500]m</p>
              <p className="text-[#92979F]">variables: [TEMP, PSAL] → argopy.fetch → pandas.filter</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#92979F] pt-2 border-t border-[#2C3035]/70">
        <span>Prompt → Gemini → Argopy → Streamlit</span>
        <span className="text-[#E8E8E3]">Conversational Discovery</span>
      </div>
    </div>
  );
}

function SarVisionVisual({ progress }: { progress: number }) {
  const [sliderVal, setSliderVal] = useState<number | null>(null);
  const split = sliderVal !== null ? sliderVal : Math.round(Math.min(88, Math.max(18, progress * 100)));

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#131518] border border-[#2C3035] p-5 sm:p-6">
      <div className="flex items-center justify-between text-xs font-mono-tech text-[#92979F] pb-3 border-b border-[#2C3035]">
        <span>Conceptual Comparison · SAR Colorization</span>
        <span className="text-[#A8BBA8]">Split {split}%</span>
      </div>

      <div className="relative my-4 flex-1 min-h-[210px] border border-[#2C3035] bg-[#101112] overflow-hidden select-none">
        {/* Monochrome Grayscale Synthetic Aperture Radar Layer */}
        <svg viewBox="0 0 360 210" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <rect width="360" height="210" fill="#18191B" />
          <path d="M0 156 Q90 124 182 142 T360 118 L360 210 L0 210 Z" fill="#2A2C30" />
          <path d="M0 118 Q112 86 206 106 T360 88 L360 156 L0 156 Z" fill="#3B3E44" />
          <path d="M0 72 Q120 42 220 74 T360 54 L360 112 L0 112 Z" fill="#232529" />
          {/* Radar backscatter speckle lines */}
          <path d="M24 38 L336 164 M12 110 L348 48 M64 190 L292 22" stroke="#E8E8E3" strokeOpacity="0.1" strokeWidth="1" />
        </svg>

        {/* AI Colorized SAR Interpretation Layer */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <svg viewBox="0 0 360 210" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <rect width="360" height="210" fill="#182229" />
            <path d="M0 156 Q90 124 182 142 T360 118 L360 210 L0 210 Z" fill="#2A463B" />
            <path d="M0 118 Q112 86 206 106 T360 88 L360 156 L0 156 Z" fill="#4E6856" />
            <path d="M0 72 Q120 42 220 74 T360 54 L360 112 L0 112 Z" fill="#243B4A" />
            <path d="M0 144 Q130 126 240 154 T360 132" stroke="#A8BBA8" strokeOpacity="0.55" strokeWidth="1.5" fill="none" />
          </svg>
        </div>

        {/* Draggable visual handle line */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[1.5px] bg-[#E8E8E3]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-[#101112] border border-[#A8BBA8] flex items-center justify-center text-[10px] font-mono-tech text-[#A8BBA8]">
            ↔
          </div>
        </div>

        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#101112]/85 border border-[#2C3035] font-mono-tech text-[10px] text-[#A8BBA8]">
          Colorized SAR
        </div>
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#101112]/85 border border-[#2C3035] font-mono-tech text-[10px] text-[#92979F]">
          Raw Grayscale
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <label htmlFor="sar-compare-slider" className="font-mono-tech text-[11px] text-[#92979F] whitespace-nowrap">
            Drag Compare
          </label>
          <input
            id="sar-compare-slider"
            type="range"
            min={5}
            max={95}
            value={split}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            aria-label="Compare raw grayscale SAR and AI-colorized SAR output"
            className="w-full accent-[#A8BBA8] cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#92979F] pt-2 border-t border-[#2C3035]/70">
          <span>Python · AI · Image Processing</span>
          <span className="text-[#E8E8E3]">Interactive Before / After</span>
        </div>
      </div>
    </div>
  );
}

function GenericArchitectureVisual({ project }: { project: ProjectItem }) {
  const firstShot = project.screenshots?.[0] ? sanitizeUrl(project.screenshots[0]) : '';
  const [imgErr, setImgErr] = useState(false);

  if (firstShot && !imgErr) {
    return (
      <div className="w-full h-full flex flex-col bg-[#131518] border border-[#2C3035] overflow-hidden">
        <img
          src={firstShot}
          alt={`${project.title} screenshot`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#131518] border border-[#2C3035] p-6">
      <div className="flex items-center justify-between text-xs font-mono-tech text-[#92979F] pb-3 border-b border-[#2C3035]">
        <span>System Architecture Overview</span>
        <span className="text-[#A8BBA8]">{project.status}</span>
      </div>
      <div className="my-6 space-y-3">
        <p className="text-sm text-[#E8E8E3] leading-relaxed">
          {project.technicalArchitecture || project.shortDescription}
        </p>
        <div className="pt-3 border-t border-[#2C3035] text-xs font-mono-tech text-[#92979F]">
          {project.techStack.join(' · ')}
        </div>
      </div>
      <div className="text-[11px] font-mono-tech text-[#92979F]">
        Case Study · {project.year || 'Engineering Build'}
      </div>
    </div>
  );
}

export function ProjectVisualizer({ project, scrollProgress = 0.65 }: ProjectVisualizerProps) {
  switch (project.visualizerType) {
    case 'thermofusion':
      return <ThermoFusionVisual progress={scrollProgress} />;
    case 'securevault':
      return <SecureVaultVisual progress={scrollProgress} />;
    case 'floatchat':
      return <FloatChatVisual progress={scrollProgress} />;
    case 'sar-vision':
      return <SarVisionVisual progress={scrollProgress} />;
    default:
      return <GenericArchitectureVisual project={project} />;
  }
}
