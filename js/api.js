const COUNTRIES_URL =
  'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';
const POPULATION_URL =
  'https://countriesnow.space/api/v0.1/countries/population';
const FLAG_BASE_URL = 'https://flagcdn.com/w320';

// In-memory cache. Ek baar data fetch hone ke baad yeh yahin save ho jata hai, taaki baar-baar same API call na karni pade.
let cachedCountries = null;


// Code ko lowercase ("in") karke FlagCDN ka image URL banata hai: [https://flagcdn.com/w320/in.png](https://flagcdn.com/w320/in.png)
export function getFlagUrl(cca2) {
  if (!cca2) return '';
  return `${FLAG_BASE_URL}/${cca2.toLowerCase()}.png`;
}



export async function fetchAllCountries(forceRefresh = false) {
  if (cachedCountries && !forceRefresh) {
    return cachedCountries;
  }

  try {
    const [countriesRes, popRes] = await Promise.all([
      fetch(COUNTRIES_URL),
      fetch(POPULATION_URL),
    ]);

    if (!countriesRes.ok) {
      throw new Error(`Countries API Error: ${countriesRes.status}`);
    }

    const countriesData = await countriesRes.json();

    if (!Array.isArray(countriesData)) {
      throw new Error('Invalid data format received from Countries API.');
    }

    // Build population lookup map (country name -> latest value)
    const popMap = new Map();
    if (popRes.ok) {
      const popJson = await popRes.json();
      if (Array.isArray(popJson?.data)) {
        popJson.data.forEach((item) => {
          const counts = item.populationCounts;
          if (Array.isArray(counts) && counts.length > 0) {
            const latest = counts[counts.length - 1];
            popMap.set(item.country.trim().toLowerCase(), latest.value);
          }
        });
      }
    }

    // Merge population into each country object
    cachedCountries = countriesData.map((country) => {
      const commonName = country.name?.common?.trim().toLowerCase() || '';
      const officialName = country.name?.official?.trim().toLowerCase() || '';
      const population =
        popMap.get(commonName) ?? popMap.get(officialName) ?? null;

      return {
        ...country,
        population,
      };
    });

    return cachedCountries;
  } catch (error) {
    console.error('Failed to fetch countries:', error);
    throw new Error(
      'Unable to load countries data. Please check your internet connection and try again.'
    );
  }
}