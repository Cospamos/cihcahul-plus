// Thin client for our own /api (Postgres behind Vercel functions).
async function call(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(data.error || `http_${res.status}`);
    err.code = data.error || `http_${res.status}`;
    throw err;
  }
  return data;
}

export const getMe = () => call('/api/me').then((d) => d.user).catch(() => null);
export const getConfig = () => call('/api/config');
export const loginWithCredential = (credential) =>
  call('/api/auth/google', { method: 'POST', body: { credential } }).then((d) => d.user);
export const logout = () => call('/api/auth/logout', { method: 'POST', body: {} });

export const getFeedbacks = () => call('/api/feedbacks');
export const saveFeedback = (stars, text, choices) =>
  call('/api/feedbacks', { method: 'POST', body: { stars, text, choices } });
export const deleteMyFeedback = () => call('/api/feedbacks', { method: 'DELETE' });
export const vote = (id, value) =>
  call(`/api/feedbacks/${encodeURIComponent(id)}/vote`, { method: 'POST', body: { value } });

import { t } from './i18n.js';

const KNOWN = ['login_required', 'wrong_domain', 'contacts_not_allowed', 'text_too_long',
  'bad_stars', 'own_review', 'invalid_token', 'email_not_verified'];
export const errorText = (e) => t(KNOWN.includes(e && e.code) ? `err.${e.code}` : 'err.generic');
