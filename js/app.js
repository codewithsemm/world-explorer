import { fetchAllCountries } from './api.js';
import {
  getFavorites,
  toggleFavorite,
  getTheme,
  saveTheme,
} from './storage.js';
import {
  renderSkeletons,
  renderCountries,
  showStatus,
  hideStatus,
  renderCountryDetail,
  renderCompareModal,
} from './ui.js';

// State
let allCountries = [];
let favorites = getFavorites();
let compareList = [];
let isFavoritesView = false;
let debounceTimer = null;

// DOM Elements
const homeBtn = document.getElementById('home-btn');
const navAllBtn = document.getElementById('nav-all');
const navFavoritesBtn = document.getElementById('nav-favorites');
const favoritesCountEl = document.getElementById('favorites-count');
const refreshBtn = document.getElementById('refresh-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIconEl = document.getElementById('theme-icon');
const themeLabelEl = document.getElementById('theme-label');

const searchInput = document.getElementById('search-input');
const regionFilter = document.getElementById('region-filter');
const sortFilter = document.getElementById('sort-filter');
const resultsCountEl = document.getElementById('results-count');
const compareBtn = document.getElementById('compare-btn');
const compareCountEl = document.getElementById('compare-count');

const statusMessageEl = document.getElementById('status-message');
const countriesGridEl = document.getElementById('countries-grid');

const countryModal = document.getElementById('country-modal');
const modalCloseBtn = document.getElementById('modal-close');
const modalContentEl = document.getElementById('modal-content');

const compareModal = document.getElementById('compare-modal');
const compareModalCloseBtn = document.getElementById('compare-modal-close');
const compareContentEl = document.getElementById('compare-content');

// Theme Helpers
function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  themeIconEl.textContent = isDark ? '☀️' : '🌙';
  themeLabelEl.textContent = isDark ? 'Light' : 'Dark';
  saveTheme(theme);
}

// UI Update Helpers
function updateFavoritesBadge() {
  favoritesCountEl.textContent = favorites.length;
}

function updateNavStyles() {
  const activeClasses = ['bg-cyan-600', 'text-white', 'shadow-sm', 'shadow-cyan-600/20', 'hover:bg-cyan-500'];
  const inactiveClasses = [
    'border',
    'border-slate-200/80',
    'bg-white/80',
    'text-slate-700',
    'hover:border-cyan-500/40',
    'hover:bg-white',
    'dark:border-white/10',
    'dark:bg-white/5',
    'dark:text-slate-200',
    'dark:hover:bg-white/10',
  ];

  if (isFavoritesView) {
    navFavoritesBtn.classList.add(...activeClasses);
    navFavoritesBtn.classList.remove(...inactiveClasses);
    navAllBtn.classList.remove(...activeClasses);
    navAllBtn.classList.add(...inactiveClasses);
  } else {
    navAllBtn.classList.add(...activeClasses);
    navAllBtn.classList.remove(...inactiveClasses);
    navFavoritesBtn.classList.remove(...activeClasses);
    navFavoritesBtn.classList.add(...inactiveClasses);
  }
}

function updateCompareBar() {
  compareCountEl.textContent = compareList.length;
  if (isFavoritesView && compareList.length > 0) {
    compareBtn.classList.remove('hidden');
    compareBtn.classList.add('flex');
    compareBtn.disabled = compareList.length !== 2;
    compareBtn.classList.toggle('opacity-50', compareList.length !== 2);
    compareBtn.classList.toggle('cursor-not-allowed', compareList.length !== 2);
  } else {
    compareBtn.classList.add('hidden');
    compareBtn.classList.remove('flex');
  }
}

// Filtering, Sorting & Rendering
function applyFiltersAndRender() {
  const query = searchInput.value.trim().toLowerCase();
  const region = regionFilter.value;
  const sortBy = sortFilter.value;

  let filtered = isFavoritesView
    ? allCountries.filter((c) => favorites.includes(c.cca3))
    : [...allCountries];

  if (region !== 'all') {
    filtered = filtered.filter((c) => c.region === region);
  }

  if (query) {
    filtered = filtered.filter((c) =>
      c.name?.common?.toLowerCase().includes(query)
    );
  }

  if (sortBy === 'pop-desc') {
    filtered.sort((a, b) => (b.population || 0) - (a.population || 0));
  } else if (sortBy === 'pop-asc') {
    filtered.sort((a, b) => (a.population || 0) - (b.population || 0));
  } else if (sortBy === 'area-desc') {
    filtered.sort((a, b) => (b.area || 0) - (a.area || 0));
  } else if (sortBy === 'area-asc') {
    filtered.sort((a, b) => (a.area || 0) - (b.area || 0));
  } else {
    filtered.sort((a, b) =>
      (a.name?.common || '').localeCompare(b.name?.common || '')
    );
  }

  updateCompareBar();

  if (filtered.length === 0) {
    countriesGridEl.innerHTML = '';
    resultsCountEl.textContent = '0 countries found';
    showStatus(statusMessageEl, {
      title: isFavoritesView ? 'No favorite countries found' : 'No results found',
      message: isFavoritesView
        ? 'Click the heart icon on any country card to save it here.'
        : 'Try adjusting your search query or region filter.',
    });
    return;
  }

  hideStatus(statusMessageEl);
  resultsCountEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'country' : 'countries'
    }${isFavoritesView ? ' in Favorites' : ''}`;

  renderCountries(countriesGridEl, filtered, {
    favorites,
    compareList,
    isFavoritesView,
  });
}

// Fetch Data
async function loadCountries(forceRefresh = false) {
  hideStatus(statusMessageEl);
  resultsCountEl.textContent = 'Loading countries...';
  renderSkeletons(countriesGridEl, 8);

  try {
    allCountries = await fetchAllCountries(forceRefresh);
    applyFiltersAndRender();
  } catch (error) {
    countriesGridEl.innerHTML = '';
    resultsCountEl.textContent = 'Failed to load data';
    showStatus(statusMessageEl, {
      title: 'Something went wrong',
      message: error.message,
      isError: true,
    });
  }
}

// Modal Controls
function openCountryModal(code) {
  const country = allCountries.find((c) => c.cca3 === code);
  if (!country) return;

  const isFav = favorites.includes(code);
  renderCountryDetail(modalContentEl, country, allCountries, isFav);
  countryModal.classList.remove('hidden');
  countryModal.classList.add('flex');
  document.body.classList.add('overflow-hidden');
}

function closeCountryModal() {
  countryModal.classList.add('hidden');
  countryModal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');
}

function openCompareModal() {
  if (compareList.length !== 2) return;
  const countryA = allCountries.find((c) => c.cca3 === compareList[0]);
  const countryB = allCountries.find((c) => c.cca3 === compareList[1]);
  if (!countryA || !countryB) return;

  renderCompareModal(compareContentEl, countryA, countryB);
  compareModal.classList.remove('hidden');
  compareModal.classList.add('flex');
  document.body.classList.add('overflow-hidden');
}

function closeCompareModal() {
  compareModal.classList.add('hidden');
  compareModal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');
}

// Event Listeners
themeToggleBtn.addEventListener('click', () => {
  const nextTheme = document.documentElement.classList.contains('dark')
    ? 'light'
    : 'dark';
  applyTheme(nextTheme);
});

homeBtn.addEventListener('click', () => {
  isFavoritesView = false;
  compareList = [];
  searchInput.value = '';
  regionFilter.value = 'all';
  sortFilter.value = 'default';
  updateNavStyles();
  applyFiltersAndRender();
});

navAllBtn.addEventListener('click', () => {
  isFavoritesView = false;
  compareList = [];
  updateNavStyles();
  applyFiltersAndRender();
});

navFavoritesBtn.addEventListener('click', () => {
  isFavoritesView = true;
  updateNavStyles();
  applyFiltersAndRender();
});

refreshBtn.addEventListener('click', () => {
  loadCountries(true);
});

// Debounced Search
searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    applyFiltersAndRender();
  }, 300);
});

regionFilter.addEventListener('change', applyFiltersAndRender);
sortFilter.addEventListener('change', applyFiltersAndRender);

// Event Delegation on Countries Grid
countriesGridEl.addEventListener('click', (e) => {
  const favBtn = e.target.closest('[data-action="toggle-favorite"]');
  if (favBtn) {
    e.stopPropagation();
    const code = favBtn.dataset.code;
    favorites = toggleFavorite(code);
    if (!favorites.includes(code)) {
      compareList = compareList.filter((item) => item !== code);
    }
    updateFavoritesBadge();
    applyFiltersAndRender();
    return;
  }

  const compareToggleBtn = e.target.closest('[data-action="toggle-compare"]');
  if (compareToggleBtn) {
    e.stopPropagation();
    const code = compareToggleBtn.dataset.code;
    if (compareList.includes(code)) {
      compareList = compareList.filter((item) => item !== code);
    } else if (compareList.length < 2) {
      compareList = [...compareList, code];
    }
    applyFiltersAndRender();
    return;
  }

  const card = e.target.closest('.country-card');
  if (card) {
    openCountryModal(card.dataset.countryCode);
  }
});

// Event Delegation on Country Detail Modal (borders + favorite button)
modalContentEl.addEventListener('click', (e) => {
  const borderBtn = e.target.closest('[data-action="open-border"]');
  if (borderBtn) {
    openCountryModal(borderBtn.dataset.code);
    return;
  }

  const modalFavBtn = e.target.closest('[data-action="modal-toggle-favorite"]');
  if (modalFavBtn) {
    const code = modalFavBtn.dataset.code;
    favorites = toggleFavorite(code);
    updateFavoritesBadge();
    applyFiltersAndRender();
    openCountryModal(code);
  }
});

compareBtn.addEventListener('click', openCompareModal);

modalCloseBtn.addEventListener('click', closeCountryModal);
compareModalCloseBtn.addEventListener('click', closeCompareModal);

countryModal.addEventListener('click', (e) => {
  if (e.target === countryModal) closeCountryModal();
});

compareModal.addEventListener('click', (e) => {
  if (e.target === compareModal) closeCompareModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCountryModal();
    closeCompareModal();
  }
});

// Init
applyTheme(getTheme());
updateFavoritesBadge();
updateNavStyles();
loadCountries();