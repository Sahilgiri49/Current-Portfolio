import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHorizontalScrollMetrics,
  contactSubmissionSchema,
  hasDuplicateSlug,
  isSafeUrl,
  normalizeSlug,
  sanitizeUrl,
} from '../../src/lib/validation/schemas';
import { ContactRateLimiter } from '../../src/lib/email/rateLimiter';
import { SEED_PROJECTS } from '../../src/data/seedPortfolio';

test('URL sanitizer permits https, http, mailto, and relative paths while blocking javascript/data XSS', () => {
  assert.equal(isSafeUrl('https://github.com/Sahilgiri49'), true);
  assert.equal(isSafeUrl('mailto:sahilgiri59902@gmail.com'), true);
  assert.equal(isSafeUrl('/assets/aistudio/sg_e7672ff5.png'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(sanitizeUrl('javascript:void(0)'), '');
});

test('Slug normalization and duplicate slug detection prevent project URL collisions', () => {
  assert.equal(normalizeSlug('  ThermoFusion AI v2! '), 'thermofusion-ai-v2');
  const existing = [
    { id: 'thermofusion', slug: 'thermofusion' },
    { id: 'securevault', slug: 'securevault' },
  ];
  assert.equal(hasDuplicateSlug('thermofusion', existing), true);
  assert.equal(hasDuplicateSlug('thermofusion', existing, 'thermofusion'), false);
  assert.equal(hasDuplicateSlug('floatchat', existing), false);
});

test('Contact submission schema validates real inquiries without a subject field and rejects malformed fields', () => {
  const valid = contactSubmissionSchema.safeParse({
    name: 'Recruiter Name',
    email: 'hiring@company.com',
    message: 'We would love to discuss your FastAPI and PyTorch project work.',
    website: '',
  });
  assert.equal(valid.success, true);

  const badEmail = contactSubmissionSchema.safeParse({
    name: 'A',
    email: 'not-an-email',
    message: 'short',
  });
  assert.equal(badEmail.success, false);
});

test('Dynamic horizontal scroll metrics scale automatically for any project count', () => {
  const oneProject = calculateHorizontalScrollMetrics(1, 1440, 1060, 48);
  assert.equal(oneProject.scrollDistancePx, 0);

  const fourProjects = calculateHorizontalScrollMetrics(4, 1440, 1060, 48);
  const sevenProjects = calculateHorizontalScrollMetrics(7, 1440, 1060, 48);
  assert.ok(fourProjects.scrollDistancePx > 1500);
  assert.ok(sevenProjects.scrollDistancePx > fourProjects.scrollDistancePx);
  assert.ok(sevenProjects.maxTranslateX > fourProjects.maxTranslateX);
});

test('ContactRateLimiter blocks duplicate submissions and enforces sliding-window rate limits', () => {
  const limiter = new ContactRateLimiter({
    maxRequests: 2,
    windowMs: 60_000,
    duplicateWindowMs: 30_000,
  });

  const t0 = 1_000_000;
  const fp1 = limiter.computeFingerprint('a@test.com', 'First test message body');
  const fp2 = limiter.computeFingerprint('a@test.com', 'Second distinct message');
  const fp3 = limiter.computeFingerprint('a@test.com', 'Third distinct message');

  assert.equal(limiter.evaluate('1.2.3.4', fp1, t0).allowed, true);
  const dup = limiter.evaluate('1.2.3.4', fp1, t0 + 1000);
  assert.equal(dup.allowed, false);
  assert.equal(dup.reason, 'DUPLICATE_SUBMISSION');

  assert.equal(limiter.evaluate('1.2.3.4', fp2, t0 + 2000).allowed, true);
  const rateLimited = limiter.evaluate('1.2.3.4', fp3, t0 + 3000);
  assert.equal(rateLimited.allowed, false);
  assert.equal(rateLimited.reason, 'RATE_LIMIT');

  // After window passes, requests succeed again
  assert.equal(limiter.evaluate('1.2.3.4', fp3, t0 + 65_000).allowed, true);
});

test('SEED_PROJECTS provides distinct valid GitHub repository and Live Demo URLs for all 4 projects', () => {
  assert.equal(SEED_PROJECTS.length, 4);
  const expected: Record<string, { githubUrl: string; liveDemoUrl: string }> = {
    thermofusion: {
      githubUrl: 'https://github.com/enkryptia2k26/ThermoFusion',
      liveDemoUrl: 'https://thermofusionsih25.vercel.app/',
    },
    securevault: {
      githubUrl: 'https://github.com/Sahilgiri49/securevalt',
      liveDemoUrl: 'https://securevalt.vercel.app/',
    },
    floatchat: {
      githubUrl: 'https://github.com/enkryptia2k26/FloatChat-SIH',
      liveDemoUrl: 'https://floatchatsih.onrender.com/',
    },
    'sar-vision': {
      githubUrl: 'https://github.com/Sahilgiri49/SAR-vision',
      liveDemoUrl: 'https://sahilgiri49.github.io/SAR-vision/',
    },
  };

  for (const project of SEED_PROJECTS) {
    const target = expected[project.slug];
    assert.ok(target, `Unexpected project slug: ${project.slug}`);
    assert.equal(sanitizeUrl(project.githubUrl), target.githubUrl);
    assert.equal(sanitizeUrl(project.liveDemoUrl), target.liveDemoUrl);
  }
});
