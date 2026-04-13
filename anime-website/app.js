// ============================================================
//  AnimeHub — Global Application State Engine
// ============================================================

const ANIME_DB = [
  { id: 1, title: 'Магическая битва',             year: 2023, rating: 9.8, episodes: 24,  genres: ['Экшен','Фэнтези'],              img: 'assets/p1.png', hue: 0   },
  { id: 2, title: 'Клинок рассекающий демонов',   year: 2023, rating: 9.6, episodes: 44,  genres: ['Экшен','Приключения'],          img: 'assets/p1.png', hue: 50  },
  { id: 3, title: 'Киберпанк: Бегущие по краю',  year: 2022, rating: 9.2, episodes: 10,  genres: ['Киберпанк','Фантастика'],       img: 'assets/p1.png', hue: 130 },
  { id: 4, title: 'Твоё имя',                     year: 2016, rating: 9.7, episodes: 1,   genres: ['Романтика','Драма'],            img: 'assets/p1.png', hue: 200 },
  { id: 5, title: 'Хоримия',                      year: 2021, rating: 8.5, episodes: 13,  genres: ['Романтика','Комедия'],          img: 'assets/p1.png', hue: 270 },
  { id: 6, title: 'Реинкарнация безработного',   year: 2021, rating: 9.4, episodes: 23,  genres: ['Фэнтези','Исекай'],             img: 'assets/p1.png', hue: 320 },
  { id: 7, title: 'Стальной алхимик: Братство',  year: 2009, rating: 9.9, episodes: 64,  genres: ['Экшен','Приключения'],          img: 'assets/p1.png', hue: 20  },
  { id: 8, title: 'Атака титанов',                year: 2013, rating: 9.8, episodes: 87,  genres: ['Экшен','Драма','Фэнтези'],      img: 'assets/p1.png', hue: 340 },
  { id: 9, title: 'Evangelion',                   year: 1995, rating: 9.5, episodes: 26,  genres: ['Меха','Драма','Фантастика'],    img: 'assets/p1.png', hue: 170 },
  { id:10, title: 'Охотник x Охотник',            year: 2011, rating: 9.7, episodes: 148, genres: ['Экшен','Приключения'],          img: 'assets/p1.png', hue: 80  },
  { id:11, title: 'Тетрадь смерти',               year: 2006, rating: 9.6, episodes: 37,  genres: ['Психологическое','Триллер'],   img: 'assets/p1.png', hue: 240 },
  { id:12, title: 'Наруто: Шиппуден',             year: 2007, rating: 9.1, episodes: 500, genres: ['Экшен','Приключения'],          img: 'assets/p1.png', hue: 30  },
];

const SCHEDULE = {
  'Понедельник':  [1, 5],
  'Вторник':      [3, 11],
  'Среда':        [7],
  'Четверг':      [6, 9],
  'Пятница':      [2, 8],
  'Суббота':      [4, 10],
  'Воскресенье':  [12],
};

// ── Auth helpers ─────────────────────────────────────────────
function getUser() {
  try { return JSON.parse(localStorage.getItem('ah_user')) || null; }
  catch { return null; }
}
function saveUser(u) { localStorage.setItem('ah_user', JSON.stringify(u)); }
function logout() { localStorage.removeItem('ah_user'); location.href = 'index.html'; }

function register(username, email, password) {
  if (!username || !email || !password) return 'Заполните все поля';
  const user = { username, email, password, avatar: username.charAt(0).toUpperCase(),
    watched: [], bookmarks: [], joinDate: new Date().toLocaleDateString('ru-RU') };
  saveUser(user);
  return null; // no error
}

function login(emailOrUser, password) {
  const u = getUser();
  if (!u) return 'Аккаунт не найден';
  if ((u.email === emailOrUser || u.username === emailOrUser) && u.password === password) return null;
  return 'Неверный логин или пароль';
}

// ── Watched / Bookmarks ───────────────────────────────────────
function addWatched(id) {
  const u = getUser(); if (!u) return;
  if (!u.watched.includes(id)) { u.watched.push(id); saveUser(u); }
}
function removeWatched(id) {
  const u = getUser(); if (!u) return;
  u.watched = u.watched.filter(x => x !== id); saveUser(u);
}
function toggleBookmark(id) {
  const u = getUser(); if (!u) { location.href = 'login.html'; return; }
  if (u.bookmarks.includes(id)) u.bookmarks = u.bookmarks.filter(x => x !== id);
  else u.bookmarks.push(id);
  saveUser(u);
  return u.bookmarks.includes(id);
}
function isBookmarked(id) { const u = getUser(); return u ? u.bookmarks.includes(id) : false; }
function isWatched(id)    { const u = getUser(); return u ? u.watched.includes(id) : false; }

// ── Recommendations ───────────────────────────────────────────
function getRecommendations(watchedIds) {
  if (watchedIds.length === 0) return ANIME_DB.slice(0, 4);
  const genreCount = {};
  watchedIds.forEach(id => {
    const a = ANIME_DB.find(x => x.id === id);
    if (a) a.genres.forEach(g => { genreCount[g] = (genreCount[g] || 0) + 1; });
  });
  const topGenres = Object.keys(genreCount).sort((a, b) => genreCount[b] - genreCount[a]).slice(0, 3);
  return ANIME_DB
    .filter(a => !watchedIds.includes(a.id) && a.genres.some(g => topGenres.includes(g)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);
}

// ── Card builder ──────────────────────────────────────────────
function buildCard(anime, showRemove = false) {
  const u = getUser();
  const bookmarked = isBookmarked(anime.id);
  const watched = isWatched(anime.id);
  return `
  <article class="card" data-id="${anime.id}">
    <div class="card-img-wrap">
      <img src="${anime.img}" alt="${anime.title}" class="card-img" style="filter:hue-rotate(${anime.hue}deg)">
      <div class="card-badges">
        <span class="badge-rating">★ ${anime.rating}</span>
      </div>
      <div class="card-overlay">
        <button class="ico-btn play-btn" title="Смотреть" onclick="openPlayer(${anime.id})">
          <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
        </button>
        <button class="ico-btn bm-btn${bookmarked?' active':''}" title="Закладка" onclick="handleBookmark(this,${anime.id})">
          <svg viewBox="0 0 24 24" fill="${bookmarked?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        </button>
      </div>
      ${watched ? '<div class="watched-badge">✓ Просмотрено</div>' : ''}
    </div>
    <div class="card-body">
      <p class="card-meta">${anime.year} · ${anime.episodes} еп.</p>
      <h3 class="card-title">${anime.title}</h3>
      <p class="card-genres">${anime.genres.join(', ')}</p>
      ${showRemove ? `<button class="btn-remove-watched" onclick="handleRemoveWatched(${anime.id})">Удалить из просмотренных</button>` : ''}
    </div>
  </article>`;
}

function handleBookmark(btn, id) {
  const active = toggleBookmark(id);
  if (active === undefined) return; // redirect happened
  btn.classList.toggle('active', active);
  const svg = btn.querySelector('svg');
  svg.setAttribute('fill', active ? 'currentColor' : 'none');
}

function handleRemoveWatched(id) {
  removeWatched(id);
  document.querySelector(`.card[data-id="${id}"]`)?.remove();
}

// ── Video Player Modal ────────────────────────────────────────
function openPlayer(id) {
  const anime = ANIME_DB.find(a => a.id === id);
  if (!anime) return;

  // Mark as watched if logged in
  addWatched(id);
  document.querySelectorAll(`.card[data-id="${id}"]`).forEach(c => {
    c.querySelector('.watched-badge') || c.querySelector('.card-img-wrap')?.insertAdjacentHTML('beforeend', '<div class="watched-badge">✓ Просмотрено</div>');
  });

  // Build or reuse modal
  let modal = document.getElementById('playerModal');
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="playerModal" class="modal-backdrop" onclick="closePlayer(event)">
        <div class="modal-box">
          <button class="modal-close-btn" onclick="document.getElementById('playerModal').classList.remove('open')">✕</button>
          <div id="playerScreen" class="player-screen">
            <div class="player-icon">▶</div>
            <p id="playerTitle" class="player-title"></p>
            <p class="player-sub">Демо-режим — плеер недоступен в статической версии</p>
          </div>
          <div id="playerInfo" class="player-info"></div>
        </div>
      </div>`);
    modal = document.getElementById('playerModal');
  }

  document.getElementById('playerTitle').textContent = anime.title;
  document.getElementById('playerInfo').innerHTML = `
    <h2>${anime.title}</h2>
    <p>${anime.year} · ${anime.episodes} серий · ${anime.genres.join(', ')}</p>
    <p class="player-rating">★ ${anime.rating} / 10</p>`;

  modal.classList.add('open');
}

function closePlayer(e) {
  if (e.target === document.getElementById('playerModal'))
    document.getElementById('playerModal').classList.remove('open');
}

// ── Navbar active link + auth UI ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Highlight active nav link
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  // Sticky navbar
  const nav = document.querySelector('.navbar');
  if (nav) window.addEventListener('scroll', () =>
    nav.classList.toggle('scrolled', scrollY > 40));

  // Update auth button area
  const u = getUser();
  const authArea = document.getElementById('authArea');
  if (authArea) {
    if (u) {
      authArea.innerHTML = `
        <a href="profile.html" class="avatar-chip" title="Профиль">
          <div class="avatar-circle">${u.avatar}</div>
          <span>${u.username}</span>
        </a>`;
    } else {
      authArea.innerHTML = `
        <a href="login.html" class="btn btn-ghost">Войти</a>
        <a href="register.html" class="btn btn-accent">Регистрация</a>`;
    }
  }

  // Mobile menu toggle
  const burger = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      burger.classList.toggle('open');
    });
  }
});
