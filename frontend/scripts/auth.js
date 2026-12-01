import { getMe, getConfig, loginWithCredential, logout, errorText } from './api.js';

let user = null;
export const currentUser = () => user;

const loadGoogle = () => new Promise((resolve, reject) => {
  if (window.google && window.google.accounts) return resolve();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload = resolve;
  s.onerror = reject;
  document.head.append(s);
});

const show = (el, on, display = 'flex') => { if (el) el.style.display = on ? display : 'none'; };

function renderAuth() {
  const unknown = $('.unknown_user');
  const known = $('.known_user');
  if (!unknown || !known) return;

  show(unknown, !user);
  show(known, !!user);
  if (!user) return;

  $('.known_user .user_name').textContent = user.name;
  const img = $('.known_user .user_info img');
  if (user.photo) { img.src = user.photo; img.alt = ''; img.style.display = 'flex'; }
  else img.style.display = 'none';
  show($('.invalid_email_warning'), !user.canPost);
}

export async function initAuth(onChange) {
  user = await getMe();
  renderAuth();
  if (onChange) onChange();

  const holder = $('#google_signin');
  if (holder && !user) {
    try {
      const [{ googleClientId }] = await Promise.all([getConfig(), loadGoogle()]);
      if (!googleClientId) throw new Error('no client id');
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          try {
            user = await loginWithCredential(credential);
            renderAuth();
            if (onChange) onChange();
          } catch (e) {
            const box = $('.form_error');
            if (box) { box.textContent = errorText(e); box.style.display = 'block'; }
          }
        },
      });
      window.google.accounts.id.renderButton(holder, {
        theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'ru',
      });
    } catch {
      holder.textContent = 'Вход через Google сейчас недоступен.';
    }
  }

  const out = $('.logout');
  if (out) out.on('click', async () => {
    await logout().catch(() => {});
    location.reload();
  });
}
