export interface EmailJsPublicConfig {
  serviceId: string;
  contactTemplateId: string;
  autoReplyTemplateId: string;
  publicKey: string;
}

export interface EmailJsConfig extends EmailJsPublicConfig {
  privateKey: string;
}

export interface ContactEmailInput {
  name: string;
  email: string;
  message: string;
  subject?: string;
  submittedAt?: string;
}

export interface EmailJsRequestPayload {
  service_id: string;
  template_id: string;
  user_id: string;
  accessToken?: string;
  template_params: Record<string, string>;
}

export const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

// Public browser EmailJS identifiers (scoped public key & template IDs — never includes private key)
export const PUBLIC_EMAILJS_CONFIG: EmailJsPublicConfig = {
  serviceId: 'service_b6lhnc5',
  contactTemplateId: 'template_b6hhuh2',
  autoReplyTemplateId: 'template_kyh7ygy',
  publicKey: 'AatovzBbBLdb2boqR',
};

const OWNER_NAME = 'Sahil Giri';
const OWNER_EMAIL = 'sahilgiri59902@gmail.com';

function cleanEnvValue(value: string | undefined): string {
  const trimmed = (value || '').trim();
  if (!trimmed || /^(YOUR_|MY_|REPLACE_|ENTER_)/i.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function resolveEmailJsConfig(
  env: Record<string, string | undefined>
): EmailJsConfig {
  const rawAutoReply = env.EMAILJS_AUTO_REPLY_TEMPLATE_ID;
  const autoReplyTemplateId =
    rawAutoReply === ''
      ? ''
      : cleanEnvValue(rawAutoReply) || PUBLIC_EMAILJS_CONFIG.autoReplyTemplateId;

  return {
    serviceId: cleanEnvValue(env.EMAILJS_SERVICE_ID) || PUBLIC_EMAILJS_CONFIG.serviceId,
    contactTemplateId:
      cleanEnvValue(env.EMAILJS_TEMPLATE_ID) || PUBLIC_EMAILJS_CONFIG.contactTemplateId,
    autoReplyTemplateId,
    publicKey: cleanEnvValue(env.EMAILJS_PUBLIC_KEY) || PUBLIC_EMAILJS_CONFIG.publicKey,
    // Security: Private Key must NEVER be hardcoded; always supply via server environment Secrets
    privateKey: cleanEnvValue(env.EMAILJS_PRIVATE_KEY),
  };
}

export function isEmailJsPublicReady(config: EmailJsPublicConfig): boolean {
  return Boolean(config.serviceId && config.contactTemplateId && config.publicKey);
}

export function isEmailJsServerReady(config: EmailJsConfig): boolean {
  return Boolean(isEmailJsPublicReady(config) && config.privateKey);
}

export function isEmailJsAutoReplyReady(config: EmailJsPublicConfig): boolean {
  return Boolean(isEmailJsPublicReady(config) && config.autoReplyTemplateId);
}

export function shouldFallbackToBrowserDispatch(status: number, _responseText = ''): boolean {
  return status === 400 || status === 403;
}

function resolveDefaultSubject(input: ContactEmailInput): string {
  const explicit = input.subject?.trim();
  if (explicit) return explicit;
  return `Portfolio message from ${input.name.trim()}`;
}

export function buildContactNotificationPayload(
  config: EmailJsPublicConfig & { privateKey?: string },
  input: ContactEmailInput
): EmailJsRequestPayload {
  const time = input.submittedAt || new Date().toISOString();
  const title = resolveDefaultSubject(input);
  const payload: EmailJsRequestPayload = {
    service_id: config.serviceId,
    template_id: config.contactTemplateId,
    user_id: config.publicKey,
    template_params: {
      name: input.name,
      from_name: input.name,
      email: input.email,
      from_email: input.email,
      reply_to: input.email,
      subject: title,
      title,
      message: input.message,
      time,
      to_name: OWNER_NAME,
      to_email: OWNER_EMAIL,
    },
  };

  if (config.privateKey) {
    payload.accessToken = config.privateKey;
  }

  return payload;
}

export function buildAutoReplyPayload(
  config: EmailJsPublicConfig & { privateKey?: string },
  input: ContactEmailInput
): EmailJsRequestPayload | null {
  if (!config.autoReplyTemplateId) {
    return null;
  }

  const time = input.submittedAt || new Date().toISOString();
  const title = resolveDefaultSubject(input);
  const payload: EmailJsRequestPayload = {
    service_id: config.serviceId,
    template_id: config.autoReplyTemplateId,
    user_id: config.publicKey,
    template_params: {
      name: input.name,
      to_name: input.name,
      from_name: OWNER_NAME,
      email: input.email,
      to_email: input.email,
      reply_to: OWNER_EMAIL,
      subject: title,
      title,
      message: input.message,
      time,
    },
  };

  if (config.privateKey) {
    payload.accessToken = config.privateKey;
  }

  return payload;
}
