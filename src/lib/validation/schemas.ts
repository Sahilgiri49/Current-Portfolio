import { z } from 'zod';

const SAFE_URL_REGEX = /^(https?:\/\/|mailto:|\/)/i;

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (/^\s*(javascript|data|vbscript):/i.test(trimmed)) return false;
  return SAFE_URL_REGEX.test(trimmed);
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  return isSafeUrl(trimmed) ? trimmed : '';
}

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function hasDuplicateSlug(
  slug: string,
  projects: Array<{ id: string; slug: string }>,
  currentId?: string
): boolean {
  const normalized = normalizeSlug(slug);
  return projects.some((p) => p.slug.toLowerCase() === normalized && p.id !== currentId);
}

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be under 100 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be under 160 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a brief message (at least 10 characters).')
    .max(3000, 'Message must be under 3000 characters.'),
  website: z.string().max(100).optional().default(''), // Honeypot field
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .max(600, 'URL must be under 600 characters.')
  .refine((val) => isSafeUrl(val), 'URL must start with https://, http://, mailto:, or /');

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens only.'),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(180).default(''),
  shortDescription: z.string().trim().min(10).max(320),
  detailedDescription: z.string().trim().min(10).max(4000),
  problemStatement: z.string().trim().max(2000).default(''),
  solution: z.string().trim().max(2000).default(''),
  contribution: z.string().trim().max(2000).default(''),
  technicalArchitecture: z.string().trim().max(2500).default(''),
  techStack: z.array(z.string().trim().min(1).max(60)).max(20),
  features: z.array(z.string().trim().min(1).max(240)).max(20).default([]),
  challenges: z.array(z.string().trim().min(1).max(240)).max(20).default([]),
  outcomes: z.array(z.string().trim().min(1).max(240)).max(20).default([]),
  screenshots: z.array(safeOptionalUrlSchema).max(12).default([]),
  visualizerType: z.enum(['thermofusion', 'securevault', 'floatchat', 'sar-vision', 'architecture']).default('architecture'),
  githubUrl: safeOptionalUrlSchema.default(''),
  liveDemoUrl: safeOptionalUrlSchema.default(''),
  status: z.enum(['Completed', 'In Progress', 'Prototype', 'Research']),
  year: z.string().trim().max(24).default('2025'),
  published: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export function calculateHorizontalScrollMetrics(
  projectCount: number,
  viewportWidth: number,
  cardWidthPx: number,
  gapPx: number
): {
  totalTrackWidth: number;
  maxTranslateX: number;
  scrollDistancePx: number;
} {
  const safeCount = Math.max(1, projectCount);
  const totalTrackWidth = safeCount * cardWidthPx + Math.max(0, safeCount - 1) * gapPx;
  const maxTranslateX = Math.max(0, totalTrackWidth - viewportWidth + Math.round(viewportWidth * 0.14));
  const scrollDistancePx = safeCount <= 1 ? 0 : Math.max(Math.round(maxTranslateX * 1.15), (safeCount - 1) * 520);
  return {
    totalTrackWidth,
    maxTranslateX,
    scrollDistancePx,
  };
}
