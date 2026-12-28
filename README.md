# 🌍 World Explorer

A responsive web application to explore countries around the world, search and filter by region, sort by population or area, save favorites, and compare two countries side-by-side.

## Live Demo
- **Live Link:** https://your-project.vercel.app

## Features
- Browse ~250 countries with flags, population, region, and capital
- Debounced search by country name
- Filter by region (Africa, Americas, Asia, Europe, Oceania)
- Sort by Population (High/Low) and Area (Largest/Smallest)
- Detailed Country Modal with currencies, languages, Google Maps link, and clickable border-country chips
- Favorites saved in `localStorage` (persists across reloads)
- Side-by-side Compare view for any 2 favorite countries
- Dark / Light mode toggle with persistence
- Skeleton loaders, empty states, and error handling

## Tech Stack
- HTML5
- Tailwind CSS (CDN)
- Vanilla JavaScript (ES Modules, `async/await`, Event Delegation)

## APIs Used
- [mledoze/countries JSON](https://raw.githubusercontent.com/mledoze/countries/master/countries.json) — Country details, capitals, regions, currencies, languages, borders
- [CountriesNow API](https://countriesnow.space/api/v0.1/countries/population) — Latest population counts
- [FlagCDN](https://flagcdn.com) — Country flags

## Screenshots
## Screenshots

### Home (Light Mode)
![Home Light Mode](./screenshots/desktop-light.png)

### Home (Dark Mode)
![Home Dark Mode](./screenshots/desktop-dark.png)

### Compare Modal
![compare Modal](./screenshots/compareView.png)

### Ctrl- Modal
![ctrl- Modal](./screenshots/ctrlminus.png)

### Compare Modal
![responsive Modal](./screenshots/responsive.png)