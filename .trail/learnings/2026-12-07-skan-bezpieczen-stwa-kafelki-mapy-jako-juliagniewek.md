---
title: "Skan bezpieczeństwa: kafelki mapy jako »other« to nie wysyłanie danych, a Referer trzeba sprawdzić ręcznie"
author: Juliagniewek
date: 2026-12-07
branch: main
cost: { minutes: 47, tokens: 429118 }
id: l-e6e1c9fc
scope: repo
status: active
src: agent
touches:
  - docs/weryfikacja/F07.md
  - docs/weryfikacja/bezpieczenstwo.md
  - src/widoki/plan.js
  - index.html
  - README.md
  - docs/funkcje/F07-planowanie-automatyczne.md
  - docs/funkcje/F08-losowanie-miejsc.md
  - docs/funkcje/F10-wiecej-miejsc.md
  - docs/plan.md
  - docs/specyfikacja.md
---

## Watch out
Przy sprawdzaniu N1 przez `performance.getEntriesByType('resource')` część kafelków OSM ma `initiatorType` „other”, a nie „img”. To obrazki z `loading="lazy"` tworzone na nowo po przebudowie panelu mapy, a nie żądania fetch. O wysyłaniu danych świadczyłyby tylko typy `fetch`, `xmlhttprequest` i `beacon`. Wbudowana przeglądarka nie pokazuje żądań obrazków z nagłówkami, więc nagłówka Referer do OSM i Wikimedia nie da się w niej zmierzyć. Trzeba go sprawdzić ręcznie w zakładce Network.

In the code: `src/widoki/plan.js` (`podklad()`), `index.html` (`<meta name="referrer" content="strict-origin">`), raport `docs/weryfikacja/bezpieczenstwo.md`.
Część zdjęć z artykułów Wikipedii jest w domenie publicznej albo na licencji FAL. Test DEC-22 ich nie przyjmuje, bo podpis wymaga adresu licencji CC, więc trzeba szukać innego pliku na Commons. Nawiasy i apostrofy w nazwach plików zapisujemy jako `%28`, `%29` i `%27`, jak w starszych wpisach, bo adres zdjęcia trafia też do `url()` w CSS.

In the code: `src/dane/katalog.js` (`ADRESY_LICENCJI`, pole `plik`), `tests/katalog.test.js` (test DEC-22).
