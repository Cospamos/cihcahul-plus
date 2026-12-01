import { currentUser } from './auth.js';
import { initLightbox } from './lightbox.js';
import {
  saveFeedback, getFeedbacks, vote, deleteMyFeedback, errorText,
} from './api.js';

const STAR = '/assets/star.svg';
const STAR_FILL = '/assets/star_fill.svg';

const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

const fillStars = (imgs, n) => imgs.forEach((img, i) => { img.src = i < n ? STAR_FILL : STAR; });

const fmtDate = (iso) => {
  const d = new Date(iso);
  return [String(d.getDate()).padStart(2, '0'), String(d.getMonth() + 1).padStart(2, '0'), d.getFullYear()].join('.');
};

/* ---------- main page: summary + review cards ---------- */

function renderSummary(stats) {
  const box = $('.graph_container');
  if (!box) return;
  box.querySelector('.ratting_summary h1').textContent = stats.total ? stats.avg.toFixed(1) : '—';
  box.querySelector('.feedbacks_cnt').textContent = stats.total;
  fillStars([...box.querySelectorAll('.rating_sars img')], Math.round(stats.avg));
  const bars = [...box.querySelectorAll('.review_distribution .progress')].reverse(); // 1..5
  bars.forEach((bar, i) => {
    bar.style.width = stats.total ? `${(stats.distribution[i] / stats.total) * 100}%` : '0%';
  });
}

function renderCards(items, onChange) {
  const container = $('.feedback_cards');
  if (!container) return;
  container.replaceChildren();

  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'empty_feedbacks';
    empty.textContent = 'Отзывов пока нет. Будьте первым!';
    container.append(empty);
    return;
  }

  const me = currentUser();
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'feedback_card';
    card.innerHTML = `
      <div class="user">
        <div class="icon"><i class="fa-solid fa-user"></i><img alt="" referrerpolicy="no-referrer"></div>
        <h3 class="name"></h3>
      </div>
      <div class="rating_info">
        <div class="rating_sars">${`<img src="${STAR}" alt="">`.repeat(5)}</div>
        <p class="date"></p>
      </div>
      <div class="review_text"></div>
      <div class="review_helpful"></div>`;

    const photo = card.querySelector('.icon img');
    if (item.photo) photo.src = item.photo; else photo.remove();
    card.querySelector('.name').textContent = item.name;
    card.querySelector('.review_text').textContent = item.text;
    card.querySelector('.date').textContent = fmtDate(item.createdAt);
    fillStars([...card.querySelectorAll('.rating_sars img')], item.stars);

    if (item.agree > 0) {
      card.querySelector('.review_helpful').textContent =
        `${item.agree} ${plural(item.agree, 'человек считает', 'человека считают', 'человек считают')} этот отзыв полезным`;
    }

    if (item.mine) {
      const del = document.createElement('button');
      del.className = 'review_delete';
      del.textContent = 'Удалить мой отзыв';
      del.on('click', async () => { await deleteMyFeedback().catch(() => {}); onChange(); });
      card.append(del);
    } else if (me && me.canPost) {
      const pull = document.createElement('div');
      pull.className = 'review_pull';
      pull.innerHTML = '<p>Был ли этот отзыв полезен?</p><button class="yes">Да</button><button class="no">Нет</button>';
      const yes = pull.querySelector('.yes'), no = pull.querySelector('.no');
      if (item.myVote === 'agree') yes.classList.add('active');
      if (item.myVote === 'disagree') no.classList.add('active');
      const send = (value) => async () => {
        try { await vote(item.id, item.myVote === value ? null : value); onChange(); } catch { /* ignore */ }
      };
      yes.on('click', send('agree'));
      no.on('click', send('disagree'));
      card.append(pull);
    }
    container.append(card);
  });
}

async function loadFeedbacks() {
  if (!$('.graph_container') && !$('.feedback_cards')) return;
  try {
    const { stats, items } = await getFeedbacks();
    renderSummary(stats);
    renderCards(items, loadFeedbacks);
  } catch {
    const c = $('.feedback_cards');
    if (c) c.textContent = 'Не удалось загрузить отзывы.';
  }
}

/* ---------- feedback form ---------- */

function initForm(stars) {
  const publish = $('.publish');
  const textArea = $('.feedback_text_content_container textarea');
  const counter = $('.feedback_text_content_container p');
  const errorBox = $('.form_error');
  if (!publish || !textArea) return;

  const params = new URLSearchParams(location.search);
  let rating = Math.min(5, Math.max(0, parseInt(params.get('star'), 10) || 0));
  const choices = {};

  const canPublish = () => {
    const u = currentUser();
    return !!(u && u.canPost && rating > 0);
  };
  const refresh = () => {
    fillStars(stars, rating);
    publish.classList.toggle('ready', canPublish());
  };
  const showError = (msg) => {
    if (!errorBox) return;
    errorBox.textContent = msg || '';
    errorBox.style.display = msg ? 'block' : 'none';
  };

  stars.forEach((el, idx) => el.on('click', () => { rating = idx + 1; refresh(); }));
  document.addEventListener('auth-changed', refresh);
  refresh();

  textArea.on('input', () => { counter.textContent = `${textArea.value.length}/500`; });

  publish.on('click', async () => {
    showError('');
    if (!currentUser()) return showError(errorText({ code: 'login_required' }));
    if (!currentUser().canPost) return showError(errorText({ code: 'wrong_domain' }));
    if (rating < 1) return showError(errorText({ code: 'bad_stars' }));
    publish.disabled = true;
    try {
      await saveFeedback(rating, textArea.value, choices);
      location.href = '/';
    } catch (e) {
      showError(errorText(e));
      publish.disabled = false;
    }
  });

  // Optional yes / don't know / no questions
  const items = $$('.choice');
  const dots = $$('.dot');
  const keys = ['offline', 'design'];
  const values = ['true', 'unknown', 'false'];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const i = [...items].indexOf(entry.target);
      dots.forEach((d) => d.classList.remove('active'));
      if (dots[i]) dots[i].classList.add('active');
    });
  }, { threshold: 0.6 });

  items.forEach((choice, idx) => {
    observer.observe(choice);
    const buttons = choice.querySelectorAll('.actions button');
    const clear = choice.querySelector('.text_info button');
    buttons.forEach((btn, i) => btn.on('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      choices[keys[idx]] = values[i];
    }));
    if (clear) clear.on('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      delete choices[keys[idx]];
    });
  });
}

export function initListeners() {
  const stars = [...$$('.feedback_react_stars img')];

  // On the landing page a star click jumps to the form with that rating.
  if (!$('.publish')) {
    stars.forEach((el, idx) => el.on('click', () => { location.href = `/feedback?star=${idx + 1}`; }));
  } else {
    initForm(stars);
  }

  initLightbox();
  loadFeedbacks();
  document.addEventListener('auth-changed', loadFeedbacks);
}
