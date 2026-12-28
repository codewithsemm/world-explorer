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
      <div class="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div class="h-44 w-full bg-slate-200 dark:bg-slate-800"></div>
        <div class="space-y-3 p-5">
          <div class="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800"></div>
          <div class="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800"></div>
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
    <div class="mx-auto max-w-md rounded-2xl border p-8 ${
      isError
        ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
    }">
      <p class="mb-2 text-4xl">${isError ? '⚠️' : '🔍'}</p>
      <h3 class="mb-1 text-lg font-bold">${title}</h3>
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
          class="country-card animate-fade-in group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <!-- Flag -->
          <div class="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src="${getFlagUrl(country.cca2)}"
              alt="Flag of ${name}"
              loading="lazy"
              class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <button
              type="button"
              data-action="toggle-favorite"
              data-code="${code}"
              aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
              class="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm backdrop-blur-sm transition hover:scale-110 dark:bg-slate-900/90"
            >
              ${isFav ? '❤️' : '🤍'}
            </button>
          </div>

          <!-- Info -->
          <div class="flex flex-1 flex-col justify-between p-5">
            <div>
              <h2 class="mb-3 text-lg font-bold text-slate-900 dark:text-white">${name}</h2>
              <ul class="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li><span class="font-semibold text-slate-900 dark:text-slate-100">Population:</span> ${population}</li>
                <li><span class="font-semibold text-slate-900 dark:text-slate-100">Region:</span> ${region}</li>
                <li><span class="font-semibold text-slate-900 dark:text-slate-100">Capital:</span> ${capital}</li>
              </ul>
            </div>

            ${
              isFavoritesView
                ? `
                <button
                  type="button"
                  data-action="toggle-compare"
                  data-code="${code}"
                  class="mt-4 w-full rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    isCompared
                      ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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
                class="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-slate-700"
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
      <div class="overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        <img
          src="${getFlagUrl(country.cca2)}"
          alt="Flag of ${name}"
          class="h-56 w-full object-cover md:h-full"
        />
      </div>

      <div class="space-y-4">
        <div>
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">${name}</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">${officialName}</p>
        </div>

        <ul class="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li><strong>Capital:</strong> ${capital}</li>
          <li><strong>Region:</strong> ${country.region || 'N/A'}${country.subregion ? ` (${country.subregion})` : ''}</li>
          ${
            country.population
              ? `<li><strong>Population:</strong> ${formatNumber(country.population)}</li>`
              : ''
          }
          <li><strong>Area:</strong> ${formatNumber(country.area)} km²</li>
          <li><strong>Currencies:</strong> ${currencies}</li>
          <li><strong>Languages:</strong> ${languages}</li>
        </ul>

        <div class="pt-1">
          <h3 class="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Border Countries:</h3>
          <div class="flex flex-wrap gap-2">${bordersHtml}</div>
        </div>

        <div class="flex flex-wrap gap-3 pt-3">
          <button
            type="button"
            data-action="modal-toggle-favorite"
            data-code="${country.cca3}"
            class="rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              isFav
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
            }"
          >
            ${isFav ? '❤️ Remove Favorite' : '🤍 Add to Favorites'}
          </button>

          <a
            href="${mapsUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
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
    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-left text-sm">
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-800">
            <th class="py-3 pr-4 text-slate-500 dark:text-slate-400">Field</th>
            <th class="px-4 py-3 text-slate-900 dark:text-white">
              <div class="flex items-center gap-2">
                <img src="${getFlagUrl(countryA.cca2)}" alt="" class="h-6 w-9 rounded object-cover" />
                <span class="font-bold">${countryA.name?.common}</span>
              </div>
            </th>
            <th class="px-4 py-3 text-slate-900 dark:text-white">
              <div class="flex items-center gap-2">
                <img src="${getFlagUrl(countryB.cca2)}" alt="" class="h-6 w-9 rounded object-cover" />
                <span class="font-bold">${countryB.name?.common}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          ${rows
            .map(
              ([label, getter]) => `
              <tr>
                <td class="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-300">${label}</td>
                <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${getter(countryA)}</td>
                <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${getter(countryB)}</td>
              </tr>
            `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}