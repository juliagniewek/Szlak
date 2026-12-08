# szlak.
Prosta aplikacja webowa dla osób, które same planują wyjazdy: zapisujesz inspirujące miejsca, zamieniasz je w podróż, rozkładasz na dni i oglądasz trasę na mapie, bez zakładania konta.

## Wypróbuj
- Aplikacja: https://juliagniewek.github.io/Szlak/
- Klikalny prototyp (wzór, nie aplikacja): https://juliagniewek.github.io/Szlak/prototyp.html
- Konta testowe: nie dotyczy, aplikacja nie ma kont. Dane zapisują się tylko w Twojej przeglądarce.

## Główna ścieżka
Osoba planująca wyjazd → zapisuje miejsca na ekranie Odkrywaj → tworzy z nich podróż → rozkłada miejsca na dni i ustala kolejność → ogląda trasę dnia na mapie (MVP-2).

## Stan funkcji
| ID | Funkcja | Priorytet | Status | Weryfikacja |
|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia | MVP-1 | zbudowana, zweryfikowana (2 rundy); W3b rozstrzygnięte: podpisy menu 16 px (DEC-19) | runda 2 (ostatnia): WARNING, 25.11.2026 — W1, W2 i kontrast z W3 naprawione ([docs/weryfikacja/F00.md](docs/weryfikacja/F00.md)) |
| F01 | Układ aplikacji i Odkrywaj | MVP-1 | zbudowana, zweryfikowana (runda 1); W1 i W2 poprawione 25.11.2026 | WARNING, 25.11.2026: [docs/weryfikacja/F01.md](docs/weryfikacja/F01.md); W1 i W2 potwierdzone w weryfikacji MVP-1 (26.11.2026) |
| F02 | Zapisywanie miejsc | MVP-1 | zbudowana 25.11.2026, zweryfikowana | MVP-1: WARNING, 26.11.2026, kryteria 6/6 spełnione ([docs/weryfikacja/MVP.md](docs/weryfikacja/MVP.md)) |
| F03 | Wyszukiwanie i filtry | MVP-2 | zbudowana 26.11.2026: sekcja Szukaj, hasło i filtry (kategoria, kraj, miasto lub region, sortowanie), chipy kategorii na Odkrywaj; zweryfikowana | MVP-2: WARNING, 26.11.2026, kryteria 5/5 spełnione ([docs/weryfikacja/MVP-2.md](docs/weryfikacja/MVP-2.md)) |
| F04 | Podróże | MVP-1 | zbudowana 25.11.2026; ekran podróży (E7) z planem dni od F05; zweryfikowana | MVP-1: WARNING, 26.11.2026, kryteria 8/8 spełnione ([docs/weryfikacja/MVP.md](docs/weryfikacja/MVP.md)) |
| F05 | Plan dni | MVP-1 | zbudowana 26.11.2026: przypisywanie do dni, kolejność ↑/↓, przenoszenie, usuwanie z podróży, okno „Dodaj miejsca”; zweryfikowana | MVP-1: WARNING, 26.11.2026, kryteria 6/6 spełnione; W1 rozstrzygnięte (DEC-21), W2 poprawione ([docs/weryfikacja/MVP.md](docs/weryfikacja/MVP.md)) |
| F06 | Mapa trasy | MVP-2 | zbudowana 26.11.2026: panel mapy obok planu (na telefonie zakładka „Mapa”), wybór „Cała podróż” albo dzień, pinezki z numerami z planu, linie osobno dla każdego dnia, podświetlanie pinezki i punktu listy; zweryfikowana | MVP-2: WARNING, 26.11.2026, kryteria 6/6 spełnione; W1, W2 i W3 poprawione ([docs/weryfikacja/MVP-2.md](docs/weryfikacja/MVP-2.md)) |
| F07 | Planowanie automatyczne („Zaplanuj za mnie”) | MVP-2 | zbudowana 01.12.2026: w podróży „Atrakcji dziennie” i „Zaplanuj za mnie” — rozkład na dni (bliskie miejsca razem), dobór brakujących z katalogu, „Cofnij” (DEC-27); zweryfikowana | WARNING, 01.12.2026, kryteria 7/7 spełnione; W1 (drugie kliknięcie usuwa „Cofnij”) do poprawy ([docs/weryfikacja/F07.md](docs/weryfikacja/F07.md)) |
| F09 | Prawdziwa mapa (podkład OpenStreetMap) | MVP-2 | zbudowana 01.12.2026: w panelu mapy ulice z OpenStreetMap pod pinezkami i liniami, podpis OSM, bez internetu siatka (DEC-26) | PASS z uwagami, 01.12.2026, kryteria 7/7 spełnione; I1, I3, I6 poprawione ([docs/weryfikacja/F09.md](docs/weryfikacja/F09.md)) |
| F08 | Losowanie miejsc i podpowiedzi z kierunku podróży | MVP-2 | zbudowana 01.12.2026: w oknie „Dodaj miejsca” miejsca z kierunku podróży na górze i „Wylosuj 3 miejsca” (z katalogu, jesienią i zimą najpierw miejsca sezonowe) (DEC-25); 07.12.2026 także dla kraju („Włochy”) i wpisu „Rzym, Włochy”, z grupą „W okolicy: [kraj]” (DEC-28) | WARNING, 01.12.2026, kryteria 6/6 spełnione; W1 i W2 poprawione ([docs/weryfikacja/F08.md](docs/weryfikacja/F08.md)); dopisek DEC-28 (KA7–KA9) czeka na weryfikację |
| F10 | Więcej miejsc: Paryż, Praga i Wiedeń | MVP-2 | zbudowana 08.12.2026: katalog ma 65 miejsc i 8 kierunków; Paryż, Praga i Wiedeń po 8 miejsc ze zdjęciami z Commons (DEC-29) | czeka na weryfikację |
| F11 | Kafelki planu do przeciągania | MVP-2 | zbudowana 08.12.2026: miejsca w planie podróży to kafelki przeciągane między dniami (mysz, palec za uchwyt), bez list „Przenieś do…”; z klawiatury ↑ ↓ przechodzą między dniami (DEC-30) | czeka na weryfikację |

## Zmiany względem specyfikacji
- Brak. Nowy wygląd (DEC-23), układ Odkrywaj (DEC-24) i F08 (DEC-25) prawdziwa mapa F09 (DEC-26) i planowanie automatyczne F07 (DEC-27) są wpisane do specyfikacji v1.9; kraj i okolice w F08 (DEC-28) do v1.10.

## Znane ograniczenia
- Dane są tylko w jednej przeglądarce na jednym urządzeniu; wyczyszczenie danych przeglądarki je usuwa (R2).
- Mapa ma podkład OpenStreetMap, ale jest nieruchoma (bez przesuwania i przybliżania), a trasa to linie proste: bez odległości i czasów przejazdu (DEC-26).
- Zdjęcia pochodzą z Wikimedia Commons i wymagają internetu; bez niego karty pokazują ikony kategorii.
- Nie sprawdzono jeszcze, czy testerzy przechodzą główną ścieżkę bez pomocy (R1).

## Co sprawdzono, a czego nie
Sprawdzono:
- **Testy automatyczne:** `npm test` — 189 testów, 189 przechodzi (08.12.2026). Obejmują kryteria akceptacji z kart funkcji i niezmienniki N1–N5.
- **Weryfikacja każdej funkcji:** sprawdzał ją agent w osobnej sesji, innej niż ta, w której funkcja powstała. Porównywał funkcję z kryteriami z karty, uruchamiał testy i klikał w przeglądarce na zestawie testowym (szerokość 1024 px i 375 px). Werdykty: F09 — PASS z uwagami; F00, F01, MVP-1 (F02, F04, F05), MVP-2 (F03, F06), F07 i F08 — WARNING, czyli wszystkie kryteria spełnione, ale z ostrzeżeniami do poprawy. Raporty są w [docs/weryfikacja/](docs/weryfikacja/).
- **Skan bezpieczeństwa (07.12.2026, PASS):** w całej historii git nie ma kluczy ani haseł. Aplikacja wysyła do sieci tylko prośby o zdjęcia z Wikimedia Commons i kafelki mapy z OpenStreetMap, a dane użytkownika zostają w przeglądarce. Tekst wpisany przez użytkownika wyświetla się jako tekst, a `?dev` nie działa na opublikowanej stronie ([docs/weryfikacja/bezpieczenstwo.md](docs/weryfikacja/bezpieczenstwo.md)).
- **Bramka prawdziwych danych (26.11.2026):** polityki prywatności GitHuba i Wikimedia przeczytałam ja, a repozytorium i informację „O danych” sprawdził agent.

Nie sprawdzono:
- Czy osoby testujące przejdą główną ścieżkę bez pomocy (R1). Test aplikacji z 2–3 osobami jeszcze się nie odbył; wcześniejszy test z 4 osobami dotyczył prototypu, nie aplikacji.
- Przeglądarek innych niż oparte na Chromium (Firefox, Safari) i prawdziwego telefonu. Widok telefonu sprawdzano tylko w zwężonym oknie (375 px).
- Nagłówka Referer, który przeglądarka wysyła do OpenStreetMap i Wikimedia. Wiadomo, jak jest ustawiony, ale nie zmierzono, co faktycznie wychodzi.
- Dopisku do F08 z 07.12.2026 (podpowiedzi z kraju i okolic, DEC-28), F10 (Paryż, Praga, Wiedeń) i F11 (przeciąganie kafelków): czekają na weryfikację w osobnej sesji. Przeciąganie palcem sprawdzono tylko w emulacji, nie na prawdziwym telefonie.
- Polityki prywatności OpenStreetMap (F09): do przeczytania przeze mnie przed udostępnieniem linku.
- Otwarte ostrzeżenie W1 z F07: drugie kliknięcie „Zaplanuj za mnie” usuwa przycisk „Cofnij”. Jeszcze niepoprawione.

## Co zrobił agent, a co ja
Ja (właścicielka projektu):
- przygotowałam materiały wejściowe: brief, klikalny prototyp, opis wyglądu (design.md) i test prototypu z 4 osobami wraz z wnioskami;
- podejmowałam decyzje produktowe: zakres MVP, odpowiedzi na pytania agenta, decyzje DEC-13–DEC-30 (m.in. nowy wygląd, prawdziwa mapa, „Zaplanuj za mnie”, przeciąganie kafelków zamiast listy „Przenieś do…”) i sposób naprawy ostrzeżeń po weryfikacji;
- zdecydowałam, że aplikacja zostaje bez logowania (07.12.2026), i odłożyłam pobieranie miejsc z API Wikipedii na później: zamiast przebudowy na kilka wieczorów wybrałam 3 nowe miasta w katalogu (DEC-29);
- zatwierdzałam każdą zmianę specyfikacji i każdą zmianę oczekiwanego wyniku testu;
- przeczytałam polityki prywatności GitHuba i Wikimedia (bramka prawdziwych danych i mapy);
- wysyłam kod na GitHub (`git push`), czyli decyduję o publikacji strony.

Agent (Claude Code):
- spisał specyfikację, karty funkcji i plan techniczny na podstawie moich materiałów i odpowiedzi;
- napisał cały kod aplikacji (F00–F11), testy i lokalny serwer (`npm start`);
- sprawdził API Wikipedii i Wikidaty próbnymi zapytaniami i dobrał zdjęcia z Commons z autorem i licencją dla nowych miejsc;
- weryfikował każdą funkcję w osobnej sesji, poprawiał ostrzeżenia po moich decyzjach i zrobił skan bezpieczeństwa;
- prowadził dokumentację: README, docs/plan.md, raporty weryfikacji, plan publikacji i wnioski w .trail/learnings/;
- robił commity w lokalnym repozytorium.

Czego agent nie robił: nie wysyłał kodu na GitHub, nie zaglądał do moich danych w przeglądarce (błędy odtwarzał na zestawie testowym) i nie zmieniał specyfikacji bez mojej zgody.

## Bezpieczeństwo i dane
- Poziom ochrony danych: P0
- Bramka prawdziwych danych: tak, 26.11.2026 — [docs/weryfikacja/MVP.md](docs/weryfikacja/MVP.md), „Bramka prawdziwych danych”; nowa usługa OpenStreetMap (F09, DEC-26): polityka prywatności OSMF do przeczytania przez właścicielkę przed publikacją
- Weryfikacja MVP-1 (F02, F04, F05, poprawki F01): WARNING, 26.11.2026 — [docs/weryfikacja/MVP.md](docs/weryfikacja/MVP.md); MVP-2 (F03, F06): WARNING, 26.11.2026, ostrzeżenia W1–W3 poprawione — [docs/weryfikacja/MVP-2.md](docs/weryfikacja/MVP-2.md)
- Weryfikacja F07: WARNING, 01.12.2026 — [docs/weryfikacja/F07.md](docs/weryfikacja/F07.md); skan bezpieczeństwa: PASS, 07.12.2026 — [docs/weryfikacja/bezpieczenstwo.md](docs/weryfikacja/bezpieczenstwo.md)
- Publikacja: plan i stan w [docs/publikacja.md](docs/publikacja.md)

## Jak uruchomić lokalnie
Potrzebne: [Node.js](https://nodejs.org) w wersji 22 lub nowszej (sprawdzone na 26.13.1; bez instalowania dodatkowych pakietów) i git.

- **Budowanie:** brak — to statyczne pliki HTML, CSS i JavaScript (moduły ES), bez Vite i Next.js. `npm start` uruchamia tylko mały serwer plików (`scripts/serwer.mjs`).
- **Port:** 8000 (adres `http://localhost:8000`).
- **Zmienne środowiskowe:** brak. Aplikacja nie używa kluczy ani pliku `.env`.
- **Baza danych (Supabase itp.):** brak. Dane użytkownika zapisują się w przeglądarce (`localStorage`, klucz `szlak.app.dane`).
- **Ustawienia spoza repozytorium:** tylko GitHub Pages. W repozytorium `Szlak` → Settings → Pages: „Deploy from a branch”, gałąź `main`, folder `/ (root)`. Każdy `git push` na `main` publikuje stronę po 1–2 minutach. Plik `.nojekyll` jest w repozytorium.

1. Pobierz repozytorium i wejdź do jego folderu:
   ```
   git clone https://github.com/juliagniewek/Szlak.git
   cd Szlak
   ```
2. Uruchom aplikację:
   ```
   npm start
   ```
   W terminalu pojawi się „szlak. działa: http://localhost:8000”. Otwórz ten adres w Chrome albo Edge.
   Dwuklik w `index.html` nie wystarczy — przeglądarka blokuje wtedy skrypty aplikacji.
   Zatrzymanie: Ctrl+C w terminalu.
3. Zestaw testowy (3 zapisane miejsca i podróż „Testowy wyjazd: Rzym”, 04–06.12.2026): otwórz
   http://localhost:8000/?dev i kliknij „Załaduj zestaw testowy”. Zestaw zastępuje dane zapisane w tej przeglądarce.
   Tryb deweloperski działa tylko na `localhost`, nie na opublikowanej stronie.
4. Atrapa przeglądarki blokującej zapis: http://localhost:8000/?dev&blokada — u góry pojawia się ostrzeżenie, a zmiany znikają po zamknięciu strony.
5. Testy (w drugim terminalu, w folderze projektu):
   ```
   npm test
   ```
   Na końcu powinno być „fail 0”.

Jeśli terminal pisze, że nie zna polecenia `npm` albo `node`, zamknij go i otwórz nowy (po instalacji Node.js stary terminal go nie widzi).

## Dokumentacja
- Brief, prototyp i testy prototypu: brief.md, prototyp.html, docs/wnioski-z-testow.md, specyfikacja-v1.md (wstępna)
- Wygląd: design.md
- Specyfikacja i karty funkcji: docs/specyfikacja.md, docs/funkcje/
- Plan techniczny: docs/plan.md
- Raporty weryfikacji: docs/weryfikacja/
- Wnioski z pracy z agentem: .trail/learnings/ (Trail-code)
