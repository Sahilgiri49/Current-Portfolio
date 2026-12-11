import crypto from 'node:crypto';

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  reason?: 'RATE_LIMIT' | 'DUPLICATE_SUBMISSION';
}

export class ContactRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly duplicateWindowMs: number;
  private readonly requestsByKey = new Map<string, number[]>();
  private readonly recentFingerprints = new Map<string, number>();

  constructor(options?: {
    maxRequests?: number;
    windowMs?: number;
    duplicateWindowMs?: number;
  }) {
    this.maxRequests = options?.maxRequests ?? 5;
    this.windowMs = options?.windowMs ?? 15 * 60 * 1000;
    this.duplicateWindowMs = options?.duplicateWindowMs ?? 5 * 60 * 1000;
  }

  public computeFingerprint(email: string, message: string): string {
    const normalized = `${email.trim().toLowerCase()}|${message.trim().toLowerCase()}`;
    return crypto.createHash('sha256').update(normalized).digest('hex');
  }

  public evaluate(
    clientKey: string,
    fingerprint: string,
    now = Date.now()
  ): RateLimitDecision {
    // Clean expired fingerprints
    for (const [fp, ts] of this.recentFingerprints.entries()) {
      if (now - ts > this.duplicateWindowMs) {
        this.recentFingerprints.delete(fp);
      }
    }

    const lastDuplicateTs = this.recentFingerprints.get(fingerprint);
    if (lastDuplicateTs !== undefined && now - lastDuplicateTs <= this.duplicateWindowMs) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((this.duplicateWindowMs - (now - lastDuplicateTs)) / 1000)
      );
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
        reason: 'DUPLICATE_SUBMISSION',
      };
    }

    const existing = this.requestsByKey.get(clientKey) ?? [];
    const active = existing.filter((ts) => now - ts < this.windowMs);

    if (active.length >= this.maxRequests) {
      const oldest = active[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1000));
      this.requestsByKey.set(clientKey, active);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
        reason: 'RATE_LIMIT',
      };
    }

    active.push(now);
    this.requestsByKey.set(clientKey, active);
    this.recentFingerprints.set(fingerprint, now);

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      retryAfterSeconds: 0,
    };
  }
}
