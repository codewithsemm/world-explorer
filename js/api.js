const COUNTRIES_URL =
  'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';
const FLAG_BASE_URL = 'https://flagcdn.com/w320';

let cachedCountries = null;

/**
 * Helper: flag URL banata hai (lowercase cca2 code se)
 */
export function getFlagUrl(cca2) {
  if (!cca2) return '';
  return `${FLAG_BASE_URL}/${cca2.toLowerCase()}.png`;
}

/**
 * Saari countries fetch karta hai (async/await + try/catch)
 * @param {boolean} forceRefresh - true ho toh cache bypass karke fresh fetch karega
 */
export async function fetchAllCountries(forceRefresh = false) {
  if (cachedCountries && !forceRefresh) {
    return cachedCountries;
  }

  try {
    const response = await fetch(COUNTRIES_URL);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} (${response.statusText})`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('Invalid data format received from API.');
    }

    cachedCountries = data;
    return data;
  } catch (error) {
    console.error('Failed to fetch countries:', error);
    throw new Error(
      'Unable to load countries data. Please check your internet connection and try again.'
    );
  }
}