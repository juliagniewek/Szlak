# Skan bezpieczeństwa · szlak.
07.12.2026 · stan `main`, commit `c319051` (ten sam co `origin/main`, czyli wersja opublikowana) · podstawa: specyfikacja, sekcja 7.
Wykonawca: agent, w tej samej sesji, w której przygotował prompt skanujący (nie w osobnej sesji weryfikatora). Kod nie był zmieniany.

## Werdykt: PASS
Nie znalazłem błędów bezpieczeństwa. N1, N4 i N5 są prawdziwe. Tekst użytkownika wyświetla się jako tekst. CSP nie dopuszcza zewnętrznych skryptów ani wysyłania danych. Na opublikowanej stronie `?dev` nie włącza trybu deweloperskiego. Testy: 186 z 186 przechodzi.

## Wyniki
| # | Co | Wynik | Dowód | Powaga, gdyby było źle |
|---|---|---|---|---|
| 1 | N4: klucze, hasła, `.env`, e-maile, dane osób w repozytorium i całej historii git | brak | `git log --all --name-only`: żadnego pliku `.env*` ani `.trail/cache/` w historii. `git log --all -p` przeszukany wzorcami kluczy (`api_key`, `secret`, `password`, `token`, `sk-…`, `AKIA…`, `ghp_…`, JWT, klucze prywatne): jedyne trafienie to wyrażenie w samym teście N4. Jedyne adresy e-mail to `…@users.noreply.github.com` i `noreply@anthropic.com`. Test N4 przechodzi. | krytyczna: repozytorium jest publiczne |
| 2 | N1: żądania sieciowe przy działaniach z danymi | tylko pliki aplikacji i obrazki | Pod `http://127.0.0.1:8002/?dev`, zestaw testowy z F00. Zapis/odpisanie miejsca (Koloseum), nowa podróż, „Zaplanuj za mnie” w „Testowy wyjazd: Rzym”, „Przesuń wyżej: Forum Romanum”. Po działaniach: 36 pobrań, wszystkie to obrazki z `upload.wikimedia.org` (zdjęcia) i `tile.openstreetmap.org` (kafelki, adresy tylko z liczb, np. `14/8760/6087.png`). Typów `fetch`, `xmlhttprequest`, `beacon`: 0. Adresy Wikimedia bez parametrów. W kodzie brak `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`. | krytyczna: plany podróży u obcych |
| 3 | Tekst użytkownika jako tekst | tak | Nowa podróż: nazwa `<img src=x onerror=alert(1)><b>test</b>`, kierunek `<script>alert(2)</script>Rzym`, opis `<img src=x onerror=alert(3)> opis testowy`. Na ekranie podróży, na liście „Moje podróże” i po przeładowaniu strony: tekst widoczny dosłownie, 0 wywołań `alert`, 0 elementów `img[src="x"]`, 0 pogrubień. Wszystkie 16 miejsc z `innerHTML` w `src/app.js` dostają HTML z szablonu `html```, który zamienia `< > & " '` na encje (`src/html.js`, `escapuj()`). `surowy()` użyte tylko w `src/ikony.js` dla stałych ikon. | wysoka: kod mógłby odczytać lub skasować dane |
| 4 | CSP i zewnętrzne skrypty | zgodne | `index.html`: `default-src 'self'; script-src 'self'; … img-src 'self' https://upload.wikimedia.org https://tile.openstreetmap.org; connect-src 'none'; form-action 'none'; base-uri 'none'`, `referrer` = `strict-origin`. Jedyny skrypt: `src/app.js` z tej samej domeny. Na opublikowanej stronie ta sama CSP i 0 skryptów spoza domeny. | wysoka |
| 5 | Opublikowana strona `https://juliagniewek.github.io/Szlak/?dev` | `?dev` nie działa | Brak przycisku „Załaduj zestaw testowy”, strona przez HTTPS, „O danych” obecne. | średnia |
| 6 | N5 i izolacja danych | prawdziwe | Po przeładowaniu (sprawdzone, że to nowe wczytanie) zapis `szlak.app.dane` identyczny jak przed. Ta sama aplikacja pod inną domeną (`localhost:8002` zamiast `127.0.0.1:8002`) ma pustą pamięć i nie pokazuje podróży z 127.0.0.1. | średnia |

## Czego nie sprawdziłem i dlaczego
- **Nagłówek Referer wysyłany do OSM i Wikimedia.** Narzędzia przeglądarki nie pokazały mi żądań obrazków z nagłówkami. Wniosek „tylko adres strony bez ścieżki” wynika z ustawienia `strict-origin`, a nie z pomiaru.
- **Drugi profil przeglądarki i okno prywatne na opublikowanej stronie.** Mam jeden profil. Izolację sprawdziłem na dwóch domenach (`127.0.0.1` i `localhost`), co działa tak samo, ale to nie jest próba w drugim profilu.
- **Twoje dane na opublikowanej stronie i pod `localhost:8000`.** Celowo ich nie otwierałem (zasady projektu).
- **Inne przeglądarki niż Chromium** (Firefox, Safari, telefon).
- **Kliknięcia prawdziwą myszą.** Panel przeglądarki był niewidoczny, więc formularz wypełniłem i kliknąłem skryptem w konsoli. Dane przeszły przez te same funkcje aplikacji, ale nie sprawdziłem samych przycisków jako elementów na ekranie.
- **Polityki prywatności GitHub, Wikimedia i OSMF.** Ich aktualność sprawdza właścicielka (bramka prawdziwych danych).
- **Konta, logowanie, dostęp jednego konta do danych drugiego:** nie dotyczy. Aplikacja nie ma kont ani serwera (DEC-10, sekcja 7; decyzja właścicielki z 07.12.2026: zostaje bez logowania).
