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

export const ERRORS = {
  login_required: 'Войдите через Google, чтобы продолжить.',
  wrong_domain: 'Отзывы могут оставлять только пользователи с почтой @elev.cihcahul.md.',
  contacts_not_allowed: 'В отзыве нельзя указывать ссылки, email и телефоны.',
  text_too_long: 'Отзыв слишком длинный (максимум 500 символов).',
  bad_stars: 'Выберите оценку от 1 до 5 звёзд.',
  own_review: 'Нельзя оценивать собственный отзыв.',
  invalid_token: 'Не удалось подтвердить вход через Google. Попробуйте ещё раз.',
  email_not_verified: 'Почта Google не подтверждена.',
};
export const errorText = (e) => ERRORS[e && e.code] || 'Что-то пошло не так. Попробуйте позже.';
