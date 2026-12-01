import { initAuth } from './auth.js';
import { initListeners } from './listener.js';

const PAGES = {
  '/': ['main_page', 'Cihcahul+ — расписание колледжа Iulia Hasdeu'],
  '/feedback': ['feedback_page', 'Оставить отзыв — Cihcahul+'],
  '/rules': ['rules_page', 'Правила отзывов — Cihcahul+'],
  '/description': ['description_page', 'Описание — Cihcahul+'],
  '/privacy': ['privacy_page', 'Политика конфиденциальности — Cihcahul+'],
};

const loadCss = (href) => new Promise((resolve) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.onload = link.onerror = resolve;
  document.head.append(link);
});

(async () => {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const [page, title] = PAGES[path] || PAGES['/'];
  document.title = title;

  const [res] = await Promise.all([fetch(`/templates/${page}.html`), loadCss(`/templates/${page}.css`)]);
  await loadCss('/desktop.css'); // after the page CSS so its overrides win
  const content = document.querySelector('content');
  content.innerHTML = await res.text();
  content.style.opacity = 1;

  initListeners();
  initAuth(() => document.dispatchEvent(new CustomEvent('auth-changed')));
})();
