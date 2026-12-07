---
title: "Skan bezpieczeństwa: kafelki mapy jako »other« to nie wysyłanie danych, a Referer trzeba sprawdzić ręcznie"
author: Juliagniewek
date: 2026-12-07
branch: main
cost: { minutes: 16, tokens: 92631 }
id: l-e6e1c9fc
scope: repo
status: active
src: agent
touches:
  - docs/weryfikacja/F07.md
  - docs/weryfikacja/bezpieczenstwo.md
  - src/widoki/plan.js
  - index.html
---

## Watch out
Przy sprawdzaniu N1 przez `performance.getEntriesByType('resource')` część kafelków OSM ma `initiatorType` „other”, a nie „img”. To obrazki z `loading="lazy"` tworzone na nowo po przebudowie panelu mapy, a nie żądania fetch. O wysyłaniu danych świadczyłyby tylko typy `fetch`, `xmlhttprequest` i `beacon`. Wbudowana przeglądarka nie pokazuje żądań obrazków z nagłówkami, więc nagłówka Referer do OSM i Wikimedia nie da się w niej zmierzyć. Trzeba go sprawdzić ręcznie w zakładce Network.

In the code: `src/widoki/plan.js` (`podklad()`), `index.html` (`<meta name="referrer" content="strict-origin">`), raport `docs/weryfikacja/bezpieczenstwo.md`.
