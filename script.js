/* script.js - barcha funksiyalar: hamburger, fetch (mock), render movies/serials, search, genres, filters, modal with player extras */

const moviesMock = [
  { id: 'm1', type: 'movie', title: "Qahramonlar Kechasi", year: 2024, genres: ["Action","Drama"], poster: "https://picsum.photos/seed/m1/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", duration:"1h 45m", rating:9.1 },
  { id: 'm2', type: 'movie', title: "Olam Orzulari", year: 2023, genres: ["Drama","Romance"], poster: "https://picsum.photos/seed/m2/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", duration:"2h 02m", rating:8.2 },
  { id: 'm3', type: 'movie', title: "Katta Jang", year: 2025, genres: ["Action","Thriller"], poster: "https://picsum.photos/seed/m3/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", duration:"1h 50m", rating:8.9 },
  { id: 's1', type: 'serial', title: "Shahar Qahramonlari S1", year: 2022, genres: ["Action","Mystery"], poster: "https://picsum.photos/seed/s1/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", seasons:3, rating:8.5 },
  { id: 's2', type: 'serial', title: "Mehribonlar", year: 2021, genres: ["Comedy","Family"], poster: "https://picsum.photos/seed/s2/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", seasons:2, rating:7.9 },
  { id: 'm4', type: 'movie', title: "Sirli Bog'cha", year: 2020, genres: ["Fantasy","Family"], poster: "https://picsum.photos/seed/m4/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", duration:"1h 30m", rating:7.5 },
  { id: 'm5', type: 'movie', title: "Nihoyat", year: 2025, genres: ["Drama"], poster: "https://picsum.photos/seed/m5/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", duration:"1h 55m", rating:9.0 },
];

const movieListEl = document.getElementById('movieList');
const serialListEl = document.getElementById('serialList');
const searchBox = document.getElementById('searchBox');
const movieModal = document.getElementById('movieModal');
const videoPlayer = document.getElementById('videoPlayer');
const videoSource = document.getElementById('videoSource');
const playbackRate = document.getElementById('playbackRate');
const pipBtn = document.getElementById('pipBtn');
const fsBtn = document.getElementById('fsBtn');
const modalClose = document.getElementById('modalClose');
const burger = document.getElementById('burger');
const mainNav = document.getElementById('mainNav');
const heroPoster = document.getElementById('heroPoster');
const heroPlay = document.getElementById('heroPlay');
const genreList = document.getElementById('genreList');
const yearFilter = document.getElementById('yearFilter');
const clearFilters = document.getElementById('clearFilters');
const heroPreview = document.getElementById('heroPreview');
const yearNow = document.getElementById('yearNow');

yearNow.textContent = new Date().getFullYear();

/* -------------- Hamburger menu -------------- */
burger.addEventListener('click', () => {
  const expanded = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!expanded));
  // toggle nav visibility for small screens
  mainNav.style.display = expanded ? '' : 'flex';
});

/* close mobile nav on resize to wide screens */
window.addEventListener('resize', () => {
  if (window.innerWidth > 880) {
    mainNav.style.display = 'flex';
    burger.setAttribute('aria-expanded', 'false');
  } else {
    mainNav.style.display = '';
  }
});

/* -------------- Data loading (mock fetch) -------------- */
/*
  loadMovies() returns a Promise that resolves to an array of items.
  Replace the internal implementation with a real fetch() call when you have an API:
    return fetch('/api/movies').then(r => r.json());
*/
function loadMovies() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(moviesMock);
    }, 160); // simulate small latency
  });
}

/* -------------- State -------------- */
let allItems = []; // combined movies + serials
let activeGenre = '';
let activeYear = '';
let lastQuery = '';

/* -------------- Render helpers -------------- */
function renderMoviesGrid(items, containerEl, typeLabel = 'Ko\'rish') {
  containerEl.innerHTML = '';
  if (!items.length) {
    containerEl.innerHTML = '<div class="empty">Hech narsa topilmadi.</div>';
    return;
  }
  items.forEach(m => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML = `
      <img class="movie-poster" src="${m.poster}" alt="${escapeHtml(m.title)} poster">
      <div class="movie-info">
        <div>
          <div class="movie-title">${escapeHtml(m.title)}</div>
          <div class="meta-left">${m.year} • ${m.genres.join(', ')} ${m.duration ? '• ' + m.duration : ''}</div>
        </div>
        <div>
          <button data-id="${m.id}" class="watch-btn" aria-label="Ko'rish ${escapeHtml(m.title)}">Ko'rish ▶</button>
        </div>
      </div>
    `;
    card.querySelector('.movie-poster').addEventListener('click', () => openMovie(m.id));
    card.querySelector('.watch-btn').addEventListener('click', (e) => { e.stopPropagation(); openMovie(m.id); });
    containerEl.appendChild(card);
  });
}

/* -------------- UI: genres and years -------------- */
function buildGenreFilter(items) {
  const genreSet = new Set();
  items.forEach(i => (i.genres || []).forEach(g => genreSet.add(g)));
  const genres = Array.from(genreSet).sort();
  genreList.innerHTML = '';
  // "All" item
  const allBtn = document.createElement('button');
  allBtn.className = 'genre-item' + (!activeGenre ? ' active' : '');
  allBtn.textContent = 'Hammasi';
  allBtn.addEventListener('click', () => { activeGenre=''; applyFilters(); });
  genreList.appendChild(allBtn);

  genres.forEach(g => {
    const btn = document.createElement('button');
    btn.className = 'genre-item' + (g === activeGenre ? ' active' : '');
    btn.textContent = g;
    btn.addEventListener('click', () => { activeGenre = (activeGenre === g ? '' : g); applyFilters(); });
    genreList.appendChild(btn);
  });

  // years
  const years = Array.from(new Set(items.map(i=>i.year))).sort((a,b)=>b-a);
  yearFilter.innerHTML = '<option value="">Hammasi</option>';
  years.forEach(y => {
    const opt = document.createElement('option');
    opt.value = String(y);
    opt.textContent = String(y);
    yearFilter.appendChild(opt);
  });
  if (activeYear) yearFilter.value = activeYear;
}

/* -------------- Searching/filtering -------------- */
searchBox.addEventListener('input', (e) => {
  lastQuery = e.target.value.trim().toLowerCase();
  applyFilters();
});

yearFilter.addEventListener('change', (e) => {
  activeYear = e.target.value;
  applyFilters();
});

clearFilters.addEventListener('click', () => {
  activeGenre = '';
  activeYear = '';
  lastQuery = '';
  searchBox.value = '';
  applyFilters();
  // reset active styles
  Array.from(genreList.children).forEach(ch => ch.classList.remove('active'));
  if (genreList.firstChild) genreList.firstChild.classList.add('active');
});

/* -------------- Apply combined filters and render -------------- */
function applyFilters() {
  let filtered = allItems.slice();

  if (lastQuery) {
    filtered = filtered.filter(i => i.title.toLowerCase().includes(lastQuery) || String(i.year).includes(lastQuery));
  }

  if (activeGenre) {
    filtered = filtered.filter(i => (i.genres || []).includes(activeGenre));
  }
  if (activeYear) {
    filtered = filtered.filter(i => String(i.year) === String(activeYear));
  }

  // split into movies and serials
  renderMoviesGrid(filtered.filter(i=>i.type==='movie'), movieListEl);
  renderMoviesGrid(filtered.filter(i=>i.type==='serial'), serialListEl);
  // update genre button active states
  Array.from(genreList.children).forEach(btn => {
    btn.classList.toggle('active', btn.textContent === activeGenre || (!activeGenre && btn.textContent === 'Hammasi'));
  });
}

/* -------------- Modal / Player -------------- */
function openMovie(id) {
  const item = allItems.find(x => x.id === id);
  if (!item) return;
  videoSource.src = item.video || '';
  videoPlayer.load();
  movieModal.setAttribute('aria-hidden','false');
  try { videoPlayer.play(); } catch(e){}
  // update hero preview poster
  if (heroPoster) heroPoster.src = item.poster;
}

function closeMovie() {
  videoPlayer.pause();
  videoSource.src = '';
  videoPlayer.load();
  movieModal.setAttribute('aria-hidden','true');
}
modalClose.addEventListener('click', closeMovie);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && movieModal.getAttribute('aria-hidden') === 'false') closeMovie(); });
movieModal.addEventListener('click', (e) => { if (e.target === movieModal) closeMovie(); });

/* Playback rate */
playbackRate.addEventListener('change', () => {
  videoPlayer.playbackRate = Number(playbackRate.value);
});

/* PiP */
pipBtn.addEventListener('click', async () => {
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      if (videoPlayer.requestPictureInPicture) {
        await videoPlayer.requestPictureInPicture();
      } else {
        alert('Sizning brauzeringiz Picture-in-Picture ni qo\'llab-quvvatlamaydi.');
      }
    }
  } catch (err) {
    console.error('PiP xato:', err);
  }
});

/* Fullscreen */
fsBtn.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    movieModal.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

/* -------------- Hero play btn opens first movie -------------- */
heroPlay.addEventListener('click', () => {
  if (allItems && allItems.length) {
    const firstMovie = allItems.find(i=>i.type==='movie') || allItems[0];
    if (firstMovie) openMovie(firstMovie.id);
    // ensure modal visible
    movieModal.setAttribute('aria-hidden','false');
  }
});

/* -------------- Escape helper for HTML injection safety -------------- */
function escapeHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

/* -------------- Initial load flow -------------- */
async function init() {
  try {
    const items = await loadMovies(); // use fetch() here if you have backend
    allItems = items;
    // render
    renderMoviesGrid(allItems.filter(i=>i.type==='movie'), movieListEl);
    renderMoviesGrid(allItems.filter(i=>i.type==='serial'), serialListEl);
    buildGenreFilter(allItems);
    populateHero(allItems);
  } catch (err) {
    movieListEl.innerHTML = '<div class="empty">Server bilan bog‘lanishda xatolik.</div>';
    serialListEl.innerHTML = '<div class="empty">Server bilan bog‘lanishda xatolik.</div>';
    console.error(err);
  }
}

/* hero poster initial */
function populateHero(items) {
  const top = items.slice().sort((a,b)=> (b.rating||0) - (a.rating||0))[0];
  if (top && heroPoster) heroPoster.src = top.poster;
}

/* call init */
init();

/* Expose closeMovie globally (if used elsewhere) */
window.closeMovie = closeMovie;
