import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLIC_EMAILJS_CONFIG,
  buildAutoReplyPayload,
  buildContactNotificationPayload,
  isEmailJsAutoReplyReady,
  isEmailJsPublicReady,
  isEmailJsServerReady,
  resolveEmailJsConfig,
  shouldFallbackToBrowserDispatch,
} from '../../src/lib/email/emailjs';

test('resolveEmailJsConfig provides public browser config while requiring private key from environment for server mode', () => {
  const withoutSecret = resolveEmailJsConfig({});
  assert.equal(withoutSecret.serviceId, 'service_b6lhnc5');
  assert.equal(withoutSecret.contactTemplateId, 'template_b6hhuh2');
  assert.equal(withoutSecret.autoReplyTemplateId, 'template_kyh7ygy');
  assert.equal(withoutSecret.publicKey, 'AatovzBbBLdb2boqR');
  assert.equal(withoutSecret.privateKey, '');
  assert.equal(isEmailJsPublicReady(withoutSecret), true);
  assert.equal(isEmailJsServerReady(withoutSecret), false);
  assert.equal(isEmailJsAutoReplyReady(withoutSecret), true);

  const withSecret = resolveEmailJsConfig({
    EMAILJS_PRIVATE_KEY: 'test-runtime-secret-key',
  });
  assert.equal(isEmailJsServerReady(withSecret), true);
  assert.equal(isEmailJsAutoReplyReady(withSecret), true);
});

test('buildContactNotificationPayload and buildAutoReplyPayload work cleanly without a subject field', () => {
  const input = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    message: 'We would love to interview you for a Python FastAPI role.',
    submittedAt: '2026-12-11T14:00:00.000Z',
  };

  // Browser public payload omits accessToken
  const browserPayload = buildContactNotificationPayload(PUBLIC_EMAILJS_CONFIG, input);
  assert.equal(browserPayload.service_id, 'service_b6lhnc5');
  assert.equal(browserPayload.template_id, 'template_b6hhuh2');
  assert.equal(browserPayload.user_id, 'AatovzBbBLdb2boqR');
  assert.equal(browserPayload.accessToken, undefined);
  assert.equal(browserPayload.template_params.name, 'Aarav Sharma');
  assert.equal(browserPayload.template_params.from_email, 'aarav@example.com');
  assert.equal(browserPayload.template_params.title, 'Portfolio message from Aarav Sharma');
  assert.equal(browserPayload.template_params.to_email, 'sahilgiri59902@gmail.com');

  // Server payload includes accessToken from env
  const serverConfig = resolveEmailJsConfig({ EMAILJS_PRIVATE_KEY: 'test-runtime-secret-key' });
  const serverContact = buildContactNotificationPayload(serverConfig, input);
  assert.equal(serverContact.accessToken, 'test-runtime-secret-key');

  const autoReplyPayload = buildAutoReplyPayload(PUBLIC_EMAILJS_CONFIG, input);
  assert.ok(autoReplyPayload);
  assert.equal(autoReplyPayload.service_id, 'service_b6lhnc5');
  assert.equal(autoReplyPayload.template_id, 'template_kyh7ygy');
  assert.equal(autoReplyPayload.accessToken, undefined);
  assert.equal(autoReplyPayload.template_params.to_email, 'aarav@example.com');
  assert.equal(autoReplyPayload.template_params.email, 'aarav@example.com');
  assert.equal(autoReplyPayload.template_params.to_name, 'Aarav Sharma');
  assert.equal(autoReplyPayload.template_params.from_name, 'Sahil Giri');
  assert.equal(autoReplyPayload.template_params.reply_to, 'sahilgiri59902@gmail.com');
});

test('buildAutoReplyPayload returns null when auto-reply template is explicitly disabled', () => {
  const config = resolveEmailJsConfig({
    EMAILJS_PRIVATE_KEY: 'test-runtime-secret-key',
    EMAILJS_AUTO_REPLY_TEMPLATE_ID: '',
  });
  assert.equal(isEmailJsServerReady(config), true);
  assert.equal(isEmailJsAutoReplyReady(config), false);
  assert.equal(
    buildAutoReplyPayload(config, {
      name: 'Test',
      email: 'test@example.com',
      message: 'Testing auto reply disabled.',
    }),
    null
  );
});

test('shouldFallbackToBrowserDispatch detects EmailJS 403 rejections and ignores placeholder env values', () => {
  const placeholderConfig = resolveEmailJsConfig({
    EMAILJS_PRIVATE_KEY: 'MY_EMAILJS_PRIVATE_KEY',
    EMAILJS_SERVICE_ID: 'YOUR_SERVICE_ID',
  });
  assert.equal(placeholderConfig.serviceId, 'service_b6lhnc5');
  assert.equal(placeholderConfig.privateKey, '');
  assert.equal(isEmailJsServerReady(placeholderConfig), false);

  assert.equal(
    shouldFallbackToBrowserDispatch(
      403,
      'API access from server-side environments is disabled.'
    ),
    true
  );
  assert.equal(
    shouldFallbackToBrowserDispatch(403, 'API calls are disabled for non-browser applications'),
    true
  );
  assert.equal(shouldFallbackToBrowserDispatch(400, 'Invalid server secret'), true);
  assert.equal(shouldFallbackToBrowserDispatch(500, 'Internal error'), false);
  assert.equal(shouldFallbackToBrowserDispatch(502, 'Bad gateway'), false);
});
