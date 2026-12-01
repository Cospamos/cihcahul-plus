import { getMe } from './api.js';
import { initAuth } from './auth.js';
import { initListeners } from './listener.js';
import { getLang, setAutoLocale, t, applyTranslations, mountLangSwitcher } from './i18n.js';

// path -> [template, title key]. Long text pages ship one template per language
// (<name>.ro.html / <name>.en.html next to the Russian <name>.html).
const PAGES = {
  '/': ['main_page', 'page.main'],
  '/feedback': ['feedback_page', 'page.feedback'],
  '/rules': ['rules_page', 'page.rules', true],
  '/description': ['description_page', 'page.description', true],
  '/privacy': ['privacy_page', 'page.privacy', true],
  '/terms': ['terms_page', 'page.terms', true],
};

const loadCss = (href) => new Promise((resolve) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.onload = link.onerror = resolve;
  document.head.append(link);
});

async function fetchTemplate(page, perLanguage) {
  const lang = getLang();
  if (perLanguage && lang !== 'ru') {
    const res = await fetch(`/templates/${page}.${lang}.html`);
    if (res.ok) return res.text();
  }
  return (await fetch(`/templates/${page}.html`)).text();
}

(async () => {
  // Language: explicit choice > Google account language > browser > Russian.
  const user = await getMe();
  setAutoLocale(user && user.locale);

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const [page, titleKey, perLanguage] = PAGES[path] || PAGES['/'];
  document.title = t(titleKey);

  const [html] = await Promise.all([fetchTemplate(page, perLanguage), loadCss(`/templates/${page}.css`)]);
  await loadCss('/desktop.css'); // after the page CSS so its overrides win

  const content = document.querySelector('content');
  content.innerHTML = html;
  applyTranslations(content);
  mountLangSwitcher();
  content.style.opacity = 1;

  initListeners();
  initAuth(() => document.dispatchEvent(new CustomEvent('auth-changed')), user);
})();
