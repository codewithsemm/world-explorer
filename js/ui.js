import { getFlagUrl } from './api.js';

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return 'N/A';
  return numberFormatter.format(num);
}

/**
 * Loading state: Skeleton Cards
 */
export function renderSkeletons(container, count = 8) {
  container.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#0E1526]">
        <div class="h-44 w-full bg-slate-200 dark:bg-slate-800/80"></div>
        <div class="space-y-3 p-5">
          <div class="h-5 w-2/3 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div class="h-12 rounded-xl bg-slate-200 dark:bg-slate-800/70"></div>
            <div class="h-12 rounded-xl bg-slate-200 dark:bg-slate-800/70"></div>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

/**
 * Status messages: Error ya Empty state
 */
export function showStatus(statusEl, { title, message, isError = false }) {
  statusEl.classList.remove('hidden');
  statusEl.innerHTML = `
    <div class="mx-auto max-w-md rounded-3xl border p-8 backdrop-blur-md ${
      isError
        ? 'border-red-200 bg-red-50/90 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
        : 'border-slate-200/80 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-[#0E1526]/80 dark:text-slate-300'
    }">
      <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${
        isError ? 'bg-red-100 dark:bg-red-900/40' : 'bg-slate-100 dark:bg-white/10'
      } text-3xl">${isError ? '⚠️' : '🔍'}</div>
      <h3 class="font-display mb-1 text-lg font-bold">${title}</h3>
      <p class="text-sm opacity-90">${message}</p>
    </div>
  `;
}

export function hideStatus(statusEl) {
  statusEl.classList.add('hidden');
  statusEl.innerHTML = '';
}

/**
 * Countries Grid dynamically render karta hai
 */
export function renderCountries(
  container,
  countries,
  { favorites = [], compareList = [], isFavoritesView = false } = {}
) {
  container.innerHTML = countries
    .map((country) => {
      const code = country.cca3;
      const name = country.name?.common || 'Unknown';
      const capital =
        Array.isArray(country.capital) && country.capital.length > 0
          ? country.capital[0]
          : 'N/A';
      const population = formatNumber(country.population);
      const region = country.region || 'N/A';
      const isFav = favorites.includes(code);
      const isCompared = compareList.includes(code);

      return `
        <article
          data-country-code="${code}"
          class="country-card animate-fade-in group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-500/10 dark:border-white/10 dark:bg-[#0E1526]/90 dark:hover:border-cyan-400/40"
        >
          <!-- Flag with Gradient Overlay & Floating Badges -->
          <div class="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src="${getFlagUrl(country.cca2)}"
              alt="Flag of ${name}"
              loading="lazy"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"></div>

            <!-- Floating Region Pill -->
            <span class="absolute bottom-3 left-3 rounded-full border border-white/20 bg-slate-950/55 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
              ${region}
            </span>

            <!-- Floating Favorite Button -->
            <button
              type="button"
              data-action="toggle-favorite"
              data-code="${code}"
              aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
              class="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/45 text-base shadow-sm backdrop-blur-md transition hover:scale-110 hover:bg-slate-950/70"
            >
              ${isFav ? '❤️' : '🤍'}
            </button>
          </div>

          <!-- Info & Stat Boxes -->
          <div class="flex flex-1 flex-col justify-between p-4">
            <div>
              <h2 class="font-display mb-3 truncate text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400">
                ${name}
              </h2>

              <div class="grid grid-cols-2 gap-2">
                <div class="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 dark:border-white/5 dark:bg-white/[0.04]">
                  <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Population</p>
                  <p class="tabular-nums mt-0.5 truncate text-xs font-bold text-slate-800 dark:text-slate-100">${population}</p>
                </div>
                <div class="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 dark:border-white/5 dark:bg-white/[0.04]">
                  <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Capital</p>
                  <p class="mt-0.5 truncate text-xs font-bold text-slate-800 dark:text-slate-100">${capital}</p>
                </div>
              </div>
            </div>

            ${
              isFavoritesView
                ? `
                <button
                  type="button"
                  data-action="toggle-compare"
                  data-code="${code}"
                  class="mt-3.5 w-full rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isCompared
                      ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm shadow-cyan-600/20 hover:bg-cyan-500'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/40 hover:bg-cyan-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                  }"
                >
                  ${isCompared ? '✓ Selected for Compare' : '+ Select to Compare'}
                </button>
              `
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');
}

/**
 * Country Detail Modal Content
 */
export function renderCountryDetail(modalContentEl, country, allCountries, isFav) {
  const name = country.name?.common || 'Unknown';
  const officialName = country.name?.official || name;
  const capital =
    Array.isArray(country.capital) && country.capital.length > 0
      ? country.capital.join(', ')
      : 'N/A';

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((c) => `${c.name}${c.symbol ? ` (${c.symbol})` : ''}`)
        .join(', ')
    : 'N/A';

  const languages = country.languages
    ? Object.values(country.languages).join(', ')
    : 'N/A';

  const borderCodes = Array.isArray(country.borders) ? country.borders : [];
  const bordersHtml =
    borderCodes.length > 0
      ? borderCodes
          .map((code) => {
            const neighbor = allCountries.find((c) => c.cca3 === code);
            const label = neighbor ? neighbor.name.common : code;
            return `
              <button
                type="button"
                data-action="open-border"
                data-code="${code}"
                class="rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-300"
              >
                ${label}
              </button>
            `;
          })
          .join('')
      : '<span class="text-sm text-slate-500 dark:text-slate-400">No bordering countries</span>';

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;

  modalContentEl.innerHTML = `
    <div class="grid gap-6 md:grid-cols-2">
      <div class="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-800">
        <img
          src="${getFlagUrl(country.cca2)}"
          alt="Flag of ${name}"
          class="h-56 w-full object-cover md:h-full"
        />
      </div>

      <div class="space-y-4">
        <div>
          <span class="mb-2 inline-block rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
            ${country.region || 'N/A'}${country.subregion ? ` · ${country.subregion}` : ''}
          </span>
          <h2 class="font-display text-2xl font-extrabold text-slate-900 dark:text-white">${name}</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">${officialName}</p>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.04]">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Capital</p>
            <p class="mt-0.5 font-bold text-slate-900 dark:text-slate-100">${capital}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.04]">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Population</p>
            <p class="tabular-nums mt-0.5 font-bold text-slate-900 dark:text-slate-100">${country.population ? formatNumber(country.population) : 'N/A'}</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.04]">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Area</p>
            <p class="tabular-nums mt-0.5 font-bold text-slate-900 dark:text-slate-100">${formatNumber(country.area)} km²</p>
          </div>
          <div class="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.04]">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Currencies</p>
            <p class="mt-0.5 font-bold text-slate-900 dark:text-slate-100">${currencies}</p>
          </div>
          <div class="col-span-2 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-white/[0.04]">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Languages</p>
            <p class="mt-0.5 font-bold text-slate-900 dark:text-slate-100">${languages}</p>
          </div>
        </div>

        <div class="pt-1">
          <h3 class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Border Countries</h3>
          <div class="flex flex-wrap gap-2">${bordersHtml}</div>
        </div>

        <div class="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            data-action="modal-toggle-favorite"
            data-code="${country.cca3}"
            class="rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              isFav
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'
            }"
          >
            ${isFav ? '❤️ Remove Favorite' : '🤍 Add to Favorites'}
          </button>

          <a
            href="${mapsUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            View on Maps ↗
          </a>
        </div>
      </div>
    </div>
  `;
}

/**
 * Side-by-side Compare Modal Content
 */
export function renderCompareModal(compareContentEl, countryA, countryB) {
  const rows = [
    ['Capital', (c) => c.capital?.[0] || 'N/A'],
    ['Region', (c) => c.region || 'N/A'],
    ['Subregion', (c) => c.subregion || 'N/A'],
    ['Population', (c) => formatNumber(c.population)],
    ['Area (km²)', (c) => formatNumber(c.area)],
    [
      'Currencies',
      (c) =>
        c.currencies
          ? Object.values(c.currencies).map((cur) => cur.name).join(', ')
          : 'N/A',
    ],
    [
      'Languages',
      (c) => (c.languages ? Object.values(c.languages).join(', ') : 'N/A'),
    ],
  ];

  compareContentEl.innerHTML = `
    <div class="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-white/10">
      <table class="w-full border-collapse text-left text-sm">
        <thead class="bg-slate-50 dark:bg-white/[0.04]">
          <tr class="border-b border-slate-200 dark:border-white/10">
            <th class="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Field</th>
            <th class="px-4 py-3.5 text-slate-900 dark:text-white">
              <div class="flex items-center gap-2.5">
                <img src="${getFlagUrl(countryA.cca2)}" alt="" class="h-6 w-9 rounded object-cover shadow-sm" />
                <span class="font-display font-bold">${countryA.name?.common}</span>
              </div>
            </th>
            <th class="px-4 py-3.5 text-slate-900 dark:text-white">
              <div class="flex items-center gap-2.5">
                <img src="${getFlagUrl(countryB.cca2)}" alt="" class="h-6 w-9 rounded object-cover shadow-sm" />
                <span class="font-display font-bold">${countryB.name?.common}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-white/5">
          ${rows
            .map(
              ([label, getter]) => `
              <tr class="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                <td class="px-4 py-3.5 font-semibold text-slate-700 dark:text-slate-300">${label}</td>
                <td class="tabular-nums px-4 py-3.5 text-slate-600 dark:text-slate-300">${getter(countryA)}</td>
                <td class="tabular-nums px-4 py-3.5 text-slate-600 dark:text-slate-300">${getter(countryB)}</td>
              </tr>
            `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}