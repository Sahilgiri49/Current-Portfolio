import { useId, useState, type ReactNode } from 'react';
import {
  ArrowLeftRight,
  BrainCircuit,
  ChartSpline,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Globe,
  Grid2x2,
  Image as ImageIcon,
  Layers,
  Mail,
  Pin,
  ScanEye,
  Server,
  Waves,
} from 'lucide-react';
import {
  resolveBrandLogo,
  type FallbackIconName,
} from '../../lib/icons/brandRegistry';
import { sanitizeUrl } from '../../lib/validation/schemas';

export interface BrandIconProps {
  /** Official technology or social platform name */
  name: string;
  /** Optional custom SVG path (24x24 viewBox) overriding the centralized registry */
  svgPath?: string;
  /** Icon glyph size in pixels (default 24) */
  size?: number;
  /** Optional secondary line in tooltip (e.g. "Primary", "Fundamentals") */
  sublabel?: string;
  /** Custom accessible label overriding default name */
  ariaLabel?: string;
  /** Show subtle hover/focus/tap tooltip (default true) */
  tooltip?: boolean;
  /** Tooltip alignment relative to the icon */
  tooltipPlacement?: 'top' | 'bottom';
  /** Enable monochrome hover accent + subtle scale/lift motion (default true) */
  interactive?: boolean;
  /** Optional external or mailto URL */
  href?: string;
  /** Optional custom class names on the outer wrapper */
  className?: string;
}

function renderFallbackGlyph(kind: FallbackIconName, size: number): ReactNode {
  const props = {
    size,
    strokeWidth: 1.65,
    'aria-hidden': true as const,
    className: 'shrink-0 block',
  };

  switch (kind) {
    case 'database':
      return <Database {...props} />;
    case 'api':
      return <ArrowLeftRight {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'ml':
      return <BrainCircuit {...props} />;
    case 'ai':
      return <Cpu {...props} />;
    case 'chart':
      return <ChartSpline {...props} />;
    case 'server':
      return <Server {...props} />;
    case 'pin':
      return <Pin {...props} />;
    case 'contract':
      return <FileCode2 {...props} />;
    case 'raster':
      return <Grid2x2 {...props} />;
    case 'vision':
      return <ScanEye {...props} />;
    case 'ocean':
      return <Waves {...props} />;
    case 'image':
      return <ImageIcon {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'code':
    default:
      return <Code2 {...props} />;
  }
}

export function BrandIcon({
  name,
  svgPath,
  size = 24,
  sublabel,
  ariaLabel,
  tooltip = true,
  tooltipPlacement = 'top',
  interactive = true,
  href,
  className = '',
}: BrandIconProps) {
  const tooltipId = useId();
  const [touchActive, setTouchActive] = useState(false);

  const entry = resolveBrandLogo(name);
  const resolvedPath = svgPath ?? (entry.kind === 'svg-path' ? entry.path : undefined);
  const displayLabel = name.trim() || entry.displayName;
  const resolvedAriaLabel = ariaLabel ?? (sublabel ? `${displayLabel} — ${sublabel}` : displayLabel);

  const safeHref = href ? sanitizeUrl(href) : '';
  const isExternalHttp = safeHref.startsWith('http://') || safeHref.startsWith('https://');

  const glyph = resolvedPath ? (
    <svg
      width={size}
      height={size}
      viewBox={entry.viewBox || '0 0 24 24'}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className="shrink-0 block"
    >
      <path d={resolvedPath} />
    </svg>
  ) : (
    renderFallbackGlyph(entry.fallbackIcon ?? 'code', size)
  );

  const tooltipNode = tooltip ? (
    <span
      id={tooltipId}
      role="tooltip"
      className={`brand-icon-tooltip ${
        tooltipPlacement === 'bottom' ? 'brand-icon-tooltip-bottom' : 'brand-icon-tooltip-top'
      }`}
    >
      <span className="whitespace-nowrap">{displayLabel}</span>
      {sublabel && (
        <span className="text-[#92979F] ml-1.5 whitespace-nowrap">· {sublabel}</span>
      )}
    </span>
  ) : null;

  const baseTriggerClasses = `brand-icon-trigger ${
    interactive ? 'brand-icon-interactive' : ''
  } ${touchActive ? 'is-active' : ''} ${className}`.trim();

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target={isExternalHttp ? '_blank' : undefined}
        rel={isExternalHttp ? 'noopener noreferrer' : undefined}
        aria-label={resolvedAriaLabel}
        aria-describedby={tooltip ? tooltipId : undefined}
        className={baseTriggerClasses}
      >
        <span className="brand-icon-glyph">{glyph}</span>
        {tooltipNode}
      </a>
    );
  }

  if (!interactive) {
    return (
      <span
        role="img"
        aria-label={resolvedAriaLabel}
        className={baseTriggerClasses}
      >
        <span className="brand-icon-glyph">{glyph}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-label={resolvedAriaLabel}
      aria-describedby={tooltip ? tooltipId : undefined}
      onClick={() => setTouchActive((prev) => !prev)}
      onBlur={() => setTouchActive(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setTouchActive(false);
          e.currentTarget.blur();
        }
      }}
      className={baseTriggerClasses}
    >
      <span className="brand-icon-glyph">{glyph}</span>
      {tooltipNode}
    </button>
  );
}
