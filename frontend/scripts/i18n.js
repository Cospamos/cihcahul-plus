// Tiny i18n: ru / ro / en. Static markup uses data-i18n="key" (text),
// data-i18n-html="key" (trusted markup from this file) and
// data-i18n-attr="placeholder:key,aria-label:key". Long pages ship one template per language.
export const LANGS = ['ru', 'ro', 'en'];
export const LANG_NAMES = { ru: 'Русский', ro: 'Română', en: 'English' };

const DICT = {
  ru: {
    'page.main': 'Cihcahul+ — расписание колледжа Iulia Hasdeu',
    'page.feedback': 'Оставить отзыв — Cihcahul+',
    'page.rules': 'Правила отзывов — Cihcahul+',
    'page.description': 'Описание — Cihcahul+',
    'page.privacy': 'Политика конфиденциальности — Cihcahul+',
    'page.terms': 'Условия использования — Cihcahul+',
    'main.privacy': 'Политика конфиденциальности',
    'main.terms': 'Условия использования',
    'lang.label': 'Язык',
    'common.back': 'Назад',
    'common.home': 'На главную',
    'main.download': 'Загрузить',
    'main.rate': 'Оцените приложение',
    'main.share': 'Поделитесь своим мнением',
    'main.write': 'Напишите отзыв',
    'main.about': 'Описание',
    'main.about_text': 'Приложение разработано специально для студентов колледжа имени Iulia Hasdeu с целью улучшения качества восприятия повседневного графика уроков',
    'main.more': 'Подробнее',
    'main.shot': 'Скриншот приложения {n}',
    'main.shot_open': 'Открыть скриншот {n}',
    'main.no_reviews': 'Отзывов пока нет. Будьте первым!',
    'main.load_failed': 'Не удалось загрузить отзывы.',
    'review.helpful_q': 'Был ли этот отзыв полезен?',
    'review.yes': 'Да',
    'review.no': 'Нет',
    'review.delete': 'Удалить мой отзыв',
    'review.helpful_one': '{n} человек считает этот отзыв полезным',
    'review.helpful_few': '{n} человека считают этот отзыв полезным',
    'review.helpful_many': '{n} человек считают этот отзыв полезным',
    'fb.subtitle': 'Оцените приложение',
    'fb.publish': 'Опубликовать',
    'fb.unknown_title': 'Вы не вошли',
    'fb.unknown_text': 'Чтобы оставить отзыв, войдите через Google.',
    'fb.bad_domain': 'Этот адрес электронной почты не поддерживается. Используйте email с окончанием @elev.cihcahul.md.',
    'fb.public_note': 'Отзыв виден всем вместе с вашим именем и фото из аккаунта Google. Почта и другие данные не публикуются.',
    'fb.more': 'Подробнее...',
    'fb.logout': 'Выйти',
    'fb.placeholder': 'Поделитесь впечатлениями (необязательно)',
    'fb.optional': 'Поделитесь своим мнением (по желанию)',
    'fb.q_offline': 'Приложение <b>работает в офлайн-режиме?</b>',
    'fb.q_design': 'В приложении <b>интуитивно понятный дизайн?</b>',
    'fb.clear': 'Очистить',
    'fb.opt_yes': 'Да',
    'fb.opt_unknown': 'Не знаю',
    'fb.opt_no': 'Нет',
    'fb.google_unavailable': 'Вход через Google сейчас недоступен.',
    'lb.title': 'Просмотр изображения',
    'lb.close': 'Закрыть',
    'lb.prev': 'Предыдущее',
    'lb.next': 'Следующее',
    'err.login_required': 'Войдите через Google, чтобы продолжить.',
    'err.wrong_domain': 'Отзывы могут оставлять только пользователи с почтой @elev.cihcahul.md.',
    'err.contacts_not_allowed': 'В отзыве нельзя указывать ссылки, email и телефоны.',
    'err.text_too_long': 'Отзыв слишком длинный (максимум 500 символов).',
    'err.bad_stars': 'Выберите оценку от 1 до 5 звёзд.',
    'err.own_review': 'Нельзя оценивать собственный отзыв.',
    'err.invalid_token': 'Не удалось подтвердить вход через Google. Попробуйте ещё раз.',
    'err.email_not_verified': 'Почта Google не подтверждена.',
    'err.generic': 'Что-то пошло не так. Попробуйте позже.',
  },
  ro: {
    'page.main': 'Cihcahul+ — orarul colegiului Iulia Hasdeu',
    'page.feedback': 'Lasă o recenzie — Cihcahul+',
    'page.rules': 'Regulile recenziilor — Cihcahul+',
    'page.description': 'Descriere — Cihcahul+',
    'page.privacy': 'Politica de confidențialitate — Cihcahul+',
    'page.terms': 'Termeni de utilizare — Cihcahul+',
    'main.privacy': 'Politica de confidențialitate',
    'main.terms': 'Termeni de utilizare',
    'lang.label': 'Limba',
    'common.back': 'Înapoi',
    'common.home': 'Pagina principală',
    'main.download': 'Descarcă',
    'main.rate': 'Evaluează aplicația',
    'main.share': 'Împărtășește-ți părerea',
    'main.write': 'Scrie o recenzie',
    'main.about': 'Descriere',
    'main.about_text': 'Aplicația a fost creată special pentru studenții colegiului „Iulia Hasdeu”, pentru a face orarul zilnic al lecțiilor mai ușor de urmărit',
    'main.more': 'Mai multe detalii',
    'main.shot': 'Captură de ecran a aplicației {n}',
    'main.shot_open': 'Deschide captura de ecran {n}',
    'main.no_reviews': 'Încă nu există recenzii. Fii primul!',
    'main.load_failed': 'Nu s-au putut încărca recenziile.',
    'review.helpful_q': 'A fost utilă această recenzie?',
    'review.yes': 'Da',
    'review.no': 'Nu',
    'review.delete': 'Șterge recenzia mea',
    'review.helpful_one': 'O persoană consideră această recenzie utilă',
    'review.helpful_few': '{n} persoane consideră această recenzie utilă',
    'review.helpful_many': '{n} de persoane consideră această recenzie utilă',
    'fb.subtitle': 'Evaluează aplicația',
    'fb.publish': 'Publică',
    'fb.unknown_title': 'Nu ești autentificat',
    'fb.unknown_text': 'Pentru a lăsa o recenzie, autentifică-te cu Google.',
    'fb.bad_domain': 'Această adresă de e-mail nu este acceptată. Folosește o adresă care se termină în @elev.cihcahul.md.',
    'fb.public_note': 'Recenzia este vizibilă tuturor, împreună cu numele și fotografia din contul tău Google. E-mailul și alte date nu se publică.',
    'fb.more': 'Mai multe detalii...',
    'fb.logout': 'Deconectare',
    'fb.placeholder': 'Împărtășește-ți impresiile (opțional)',
    'fb.optional': 'Spune-ne părerea ta (opțional)',
    'fb.q_offline': 'Aplicația <b>funcționează fără internet?</b>',
    'fb.q_design': 'Aplicația are un <b>design intuitiv?</b>',
    'fb.clear': 'Șterge',
    'fb.opt_yes': 'Da',
    'fb.opt_unknown': 'Nu știu',
    'fb.opt_no': 'Nu',
    'fb.google_unavailable': 'Autentificarea cu Google nu este disponibilă momentan.',
    'lb.title': 'Previzualizare imagine',
    'lb.close': 'Închide',
    'lb.prev': 'Anterioara',
    'lb.next': 'Următoarea',
    'err.login_required': 'Autentifică-te cu Google pentru a continua.',
    'err.wrong_domain': 'Recenzii pot lăsa doar utilizatorii cu e-mail @elev.cihcahul.md.',
    'err.contacts_not_allowed': 'Recenzia nu poate conține linkuri, e-mailuri sau numere de telefon.',
    'err.text_too_long': 'Recenzia este prea lungă (maximum 500 de caractere).',
    'err.bad_stars': 'Alege o evaluare de la 1 la 5 stele.',
    'err.own_review': 'Nu poți evalua propria recenzie.',
    'err.invalid_token': 'Autentificarea cu Google nu a putut fi confirmată. Încearcă din nou.',
    'err.email_not_verified': 'E-mailul Google nu este confirmat.',
    'err.generic': 'Ceva nu a mers bine. Încearcă mai târziu.',
  },
  en: {
    'page.main': 'Cihcahul+ — Iulia Hasdeu College timetable',
    'page.feedback': 'Leave a review — Cihcahul+',
    'page.rules': 'Review guidelines — Cihcahul+',
    'page.description': 'About — Cihcahul+',
    'page.privacy': 'Privacy policy — Cihcahul+',
    'page.terms': 'Terms of use — Cihcahul+',
    'main.privacy': 'Privacy policy',
    'main.terms': 'Terms of use',
    'lang.label': 'Language',
    'common.back': 'Back',
    'common.home': 'Home',
    'main.download': 'Download',
    'main.rate': 'Rate the app',
    'main.share': 'Share your opinion',
    'main.write': 'Write a review',
    'main.about': 'About',
    'main.about_text': 'The app was built specifically for students of Iulia Hasdeu College to make the daily lesson schedule easier to follow',
    'main.more': 'Learn more',
    'main.shot': 'App screenshot {n}',
    'main.shot_open': 'Open screenshot {n}',
    'main.no_reviews': 'No reviews yet. Be the first!',
    'main.load_failed': 'Could not load reviews.',
    'review.helpful_q': 'Was this review helpful?',
    'review.yes': 'Yes',
    'review.no': 'No',
    'review.delete': 'Delete my review',
    'review.helpful_one': '{n} person found this review helpful',
    'review.helpful_few': '{n} people found this review helpful',
    'review.helpful_many': '{n} people found this review helpful',
    'fb.subtitle': 'Rate the app',
    'fb.publish': 'Publish',
    'fb.unknown_title': 'You are not signed in',
    'fb.unknown_text': 'Sign in with Google to leave a review.',
    'fb.bad_domain': 'This email address is not supported. Use an email ending in @elev.cihcahul.md.',
    'fb.public_note': 'Your review is visible to everyone together with the name and photo from your Google account. Your email and other data are not published.',
    'fb.more': 'Learn more...',
    'fb.logout': 'Sign out',
    'fb.placeholder': 'Share your impressions (optional)',
    'fb.optional': 'Tell us what you think (optional)',
    'fb.q_offline': 'Does the app <b>work offline?</b>',
    'fb.q_design': 'Does the app have an <b>intuitive design?</b>',
    'fb.clear': 'Clear',
    'fb.opt_yes': 'Yes',
    'fb.opt_unknown': "Don't know",
    'fb.opt_no': 'No',
    'fb.google_unavailable': 'Google sign-in is unavailable right now.',
    'lb.title': 'Image preview',
    'lb.close': 'Close',
    'lb.prev': 'Previous',
    'lb.next': 'Next',
    'err.login_required': 'Sign in with Google to continue.',
    'err.wrong_domain': 'Only users with an @elev.cihcahul.md email can leave reviews.',
    'err.contacts_not_allowed': 'Reviews cannot contain links, email addresses or phone numbers.',
    'err.text_too_long': 'The review is too long (500 characters maximum).',
    'err.bad_stars': 'Choose a rating from 1 to 5 stars.',
    'err.own_review': "You can't rate your own review.",
    'err.invalid_token': 'Google sign-in could not be verified. Please try again.',
    'err.email_not_verified': 'Your Google email is not verified.',
    'err.generic': 'Something went wrong. Please try again later.',
  },
};

const KEY = 'cp_lang';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

let autoLocale = null; // language from the user's Google account (set after login)
export const setAutoLocale = (l) => { autoLocale = LANGS.includes(l) ? l : null; };

const fromBrowser = () => {
  for (const l of navigator.languages || [navigator.language]) {
    const code = String(l || '').slice(0, 2).toLowerCase();
    if (LANGS.includes(code)) return code;
  }
  return null;
};

// Priority: explicit choice > Google account language > browser language > Russian.
export const hasExplicitChoice = () => LANGS.includes(read());
export const getLang = () => (hasExplicitChoice() ? read() : autoLocale || fromBrowser() || 'ru');

export const setLang = (l) => {
  if (!LANGS.includes(l) || l === getLang()) return false;
  try { localStorage.setItem(KEY, l); } catch { /* private mode: reload keeps the old language */ }
  return true;
};

export const t = (key, vars = {}) => {
  const s = DICT[getLang()][key] ?? DICT.ru[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
};

// Slavic plural category for ru, simple one/other for ro/en.
export const pluralKey = (n) => {
  const lang = getLang();
  if (lang === 'ru') {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'one';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'few';
    return 'many';
  }
  if (n === 1) return 'one';
  // Romanian: 2-19 (and ...01-...19) use "persoane", otherwise "de persoane"
  if (lang === 'ro') { const m = n % 100; return (m >= 2 && m <= 19) || n === 0 ? 'few' : 'many'; }
  return 'many';
};

export function applyTranslations(root = document) {
  document.documentElement.lang = getLang();
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(',').forEach((pair) => {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr.trim(), t(key.trim()));
    });
  });
}

// Floating language switcher (top-right). Changing language reloads the page:
// simplest way to re-render every dynamic piece consistently.
export function mountLangSwitcher() {
  if (document.querySelector('.lang_switch')) return;
  const box = document.createElement('div');
  box.className = 'lang_switch';
  box.innerHTML = `
    <button class="lang_btn" aria-haspopup="listbox" aria-expanded="false">
      <i class="fa-solid fa-globe"></i><span></span>
    </button>
    <ul class="lang_menu" role="listbox"></ul>`;
  document.body.append(box);

  const btn = box.querySelector('.lang_btn');
  const menu = box.querySelector('.lang_menu');
  btn.setAttribute('aria-label', t('lang.label'));
  btn.querySelector('span').textContent = getLang().toUpperCase();

  LANGS.forEach((code) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.tabIndex = 0;
    li.textContent = LANG_NAMES[code];
    if (code === getLang()) li.setAttribute('aria-selected', 'true');
    const choose = () => { if (setLang(code)) location.reload(); else close(); };
    li.addEventListener('click', choose);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
    menu.append(li);
  });

  const close = () => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = box.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('[aria-selected="true"]')?.focus();
  });
  document.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.focus(); } });
}
