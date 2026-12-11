import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { contactSubmissionSchema } from './src/lib/validation/schemas.ts';
import { ContactRateLimiter } from './src/lib/email/rateLimiter.ts';
import {
  EMAILJS_ENDPOINT,
  buildAutoReplyPayload,
  buildContactNotificationPayload,
  isEmailJsAutoReplyReady,
  isEmailJsPublicReady,
  isEmailJsServerReady,
  resolveEmailJsConfig,
  shouldFallbackToBrowserDispatch,
  type EmailJsRequestPayload,
} from './src/lib/email/emailjs.ts';
import { SEED_PROJECTS } from './src/data/seedPortfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Load Firebase projectId for ID-token verification (verifyIdToken needs zero IAM!)
let firebaseProjectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
const appletConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
if (fs.existsSync(appletConfigPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(appletConfigPath, 'utf8')) as { projectId?: string };
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      firebaseProjectId = parsed.projectId;
    }
  } catch {
    // Ignore malformed config
  }
}

const adminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId })
  : null;

const allowedAdminEmails = new Set(
  (process.env.ADMIN_ALLOWED_EMAILS || 'sahilgiri59902@gmail.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

const allowedAdminUids = new Set(
  (process.env.ADMIN_ALLOWED_UIDS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean)
);

const contactRateLimiter = new ContactRateLimiter({
  maxRequests: Number(process.env.CONTACT_RATE_LIMIT_MAX || 5),
  windowMs: Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
});

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

async function sendEmailJsRequest(payload: EmailJsRequestPayload): Promise<globalThis.Response> {
  return fetch(EMAILJS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000),
  });
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Practical security headers compatible with AI Studio iframe, Google Fonts, Firebase & Analytics
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const devConnectOrigins = !isProduction ? ' ws://localhost:* ws://127.0.0.1:*' : '';
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com https://www.googletagmanager.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        `connect-src 'self'${devConnectOrigins} https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.emailjs.com https://www.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com`,
        "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
      ].join('; ')
    );
    next();
  });

  // Health & public service capabilities (never reveals secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    const emailJsConfig = resolveEmailJsConfig(process.env);
    const serverReady = isEmailJsServerReady(emailJsConfig);
    const publicReady = isEmailJsPublicReady(emailJsConfig);
    res.json({
      status: 'ok',
      emailJsConfigured: serverReady || publicReady,
      emailJsMode: serverReady ? 'server' : publicReady ? 'browser' : 'unconfigured',
      autoReplyConfigured: isEmailJsAutoReplyReady(emailJsConfig),
      firebaseConfigured: Boolean(firebaseProjectId),
    });
  });

  // Server-verified Firebase Admin authorization endpoint
  app.post('/api/admin/verify', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ authorized: false, error: 'Missing authorization token.' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token || !adminApp) {
      res.status(503).json({ authorized: false, error: 'Authentication verification service unavailable.' });
      return;
    }

    try {
      const decoded = await getAdminAuth(adminApp).verifyIdToken(token);
      const email = (decoded.email || '').toLowerCase();
      const emailVerified = Boolean(decoded.email_verified);
      const isAllowed =
        emailVerified && (allowedAdminEmails.has(email) || allowedAdminUids.has(decoded.uid));

      if (!isAllowed) {
        res.status(403).json({
          authorized: false,
          error: 'This Google account is not authorized to administer this portfolio.',
        });
        return;
      }

      const emailJsConfig = resolveEmailJsConfig(process.env);
      res.json({
        authorized: true,
        uid: decoded.uid,
        email,
        emailJsConfigured:
          isEmailJsServerReady(emailJsConfig) || isEmailJsPublicReady(emailJsConfig),
      });
    } catch {
      res.status(401).json({
        authorized: false,
        error: 'Session expired or invalid token. Please sign in again.',
      });
    }
  });

  // Server-side Contact Form Endpoint (Zod validation + honeypot + rate limit + EmailJS)
  app.post('/api/contact', async (req: Request, res: Response) => {
    const parsed = contactSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: parsed.error.issues[0]?.message || 'Please check the contact form fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { name, email, message, website } = parsed.data;

    // Honeypot check: silently ignore automated bot submissions
    if (website && website.trim().length > 0) {
      res.status(200).json({ ok: true, code: 'ACCEPTED' });
      return;
    }

    const clientIp = getClientIp(req);
    const fingerprint = contactRateLimiter.computeFingerprint(email, message);
    const rateDecision = contactRateLimiter.evaluate(clientIp, fingerprint);

    if (!rateDecision.allowed) {
      const status = rateDecision.reason === 'DUPLICATE_SUBMISSION' ? 409 : 429;
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(status).json({
        ok: false,
        code: rateDecision.reason,
        error:
          rateDecision.reason === 'DUPLICATE_SUBMISSION'
            ? 'This message was already submitted recently. Please wait before sending again.'
            : `Too many requests. Please wait ${rateDecision.retryAfterSeconds} seconds before trying again.`,
      });
      return;
    }

    const emailJsConfig = resolveEmailJsConfig(process.env);
    const submittedAt = new Date().toISOString();

    if (!isEmailJsServerReady(emailJsConfig)) {
      if (isEmailJsPublicReady(emailJsConfig)) {
        res.status(200).json({
          ok: true,
          code: 'BROWSER_DISPATCH_READY',
          mode: 'browser',
          submittedAt,
        });
        return;
      }

      res.status(503).json({
        ok: false,
        code: 'EMAILJS_NOT_CONFIGURED',
        error:
          'Direct email dispatch is awaiting EmailJS credentials. You can reach Sahil directly at sahilgiri59902@gmail.com.',
      });
      return;
    }

    try {
      const contactPayload = buildContactNotificationPayload(emailJsConfig, {
        name,
        email,
        message,
        submittedAt,
      });

      const emailRes = await sendEmailJsRequest(contactPayload);
      if (!emailRes.ok) {
        const detail = await emailRes.text().catch(() => '');
        if (
          shouldFallbackToBrowserDispatch(emailRes.status, detail) &&
          isEmailJsPublicReady(emailJsConfig)
        ) {
          res.status(200).json({
            ok: true,
            code: 'BROWSER_DISPATCH_READY',
            mode: 'browser',
            submittedAt,
          });
          return;
        }
        console.error('EmailJS Contact delivery failed:', emailRes.status, detail.slice(0, 200));
        res.status(502).json({
          ok: false,
          code: 'EMAIL_DELIVERY_FAILED',
          error:
            'The email provider rejected this request. Please verify EmailJS settings or email sahilgiri59902@gmail.com directly.',
        });
        return;
      }

      let autoReplySent = false;
      const autoReplyPayload = buildAutoReplyPayload(emailJsConfig, {
        name,
        email,
        message,
        submittedAt,
      });

      if (autoReplyPayload) {
        try {
          const replyRes = await sendEmailJsRequest(autoReplyPayload);
          if (replyRes.ok) {
            autoReplySent = true;
          } else {
            const replyDetail = await replyRes.text().catch(() => '');
            console.warn(
              'EmailJS Auto-Reply warning (primary message delivered):',
              replyRes.status,
              replyDetail.slice(0, 200)
            );
          }
        } catch (replyErr) {
          console.warn(
            'EmailJS Auto-Reply network warning (primary message delivered):',
            replyErr instanceof Error ? replyErr.message : 'unknown error'
          );
        }
      }

      res.status(200).json({
        ok: true,
        code: 'DELIVERED',
        mode: 'server',
        autoReplySent,
        message: autoReplySent
          ? 'Your message has been delivered to Sahil Giri, and a confirmation email is on its way.'
          : 'Your message has been delivered to Sahil Giri.',
      });
    } catch (error) {
      console.error('Contact dispatch error:', error);
      res.status(502).json({
        ok: false,
        code: 'EMAIL_NETWORK_ERROR',
        error: 'Unable to reach the email delivery service right now. Please try again shortly.',
      });
    }
  });

  // Dynamic SEO sitemap.xml & robots.txt
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const today = new Date().toISOString().split('T')[0];
    const urls = [
      { loc: `${baseUrl}/`, priority: '1.0' },
      ...SEED_PROJECTS.filter((p) => p.published).map((p) => ({
        loc: `${baseUrl}/projects/${p.slug}`,
        priority: '0.85',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1h', index: false }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sahil Giri portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
