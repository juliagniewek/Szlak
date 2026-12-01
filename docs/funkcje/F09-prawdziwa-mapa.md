# F09 · Prawdziwa mapa (podkład OpenStreetMap)
**Status:** do zrobienia · **Priorytet:** MVP-2 (dodane 01.12.2026, DEC-26) · **Złożoność:** wysoka → poziom Wysoki — rzut na kafelki, zmiana CSP i ochrony danych, N3 bez zmian
**Zależy od:** F06 · **Źródło:** właścicielka (01.12.2026), DEC-26 (zastępuje część DEC-9)

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 7 (N1, N3, usługi zewnętrzne, bramka prawdziwych danych), DEC-9, DEC-26 · docs/funkcje/F06-mapa-trasy.md · src/mapa.js, src/widoki/plan.js (panelMapy) · index.html (CSP) · src/widoki/menu.js („O danych”) · zasady korzystania z kafelków OpenStreetMap (https://operations.osmfoundation.org/policies/tiles/)

## Cel
Panel mapy w podróży pokazuje prawdziwą mapę z ulicami pod pinezkami i liniami trasy, zamiast schematu z siatką.

## Zachowanie
1. Pod pinezkami i liniami jest podkład z kafelków OpenStreetMap (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`), ułożonych przez aplikację jako obrazki, bez zewnętrznej biblioteki. Położenie pinezek i linii liczy rzut Mercatora, ten sam co kafelków, więc pinezka stoi na swoim miejscu na mapie.
2. Mapa sama dopasowuje przybliżenie i środek do pokazanych punktów („Cała podróż” albo wybrany dzień), z marginesem jak dziś; najbliżej przybliżenie 17, przy jednym punkcie 15. Mapa jest nieruchoma: bez przesuwania i przybliżania myszą ani palcem (poza zakresem).
3. Pinezki, numery z planu (N3), kolory dni, linie osobno dla każdego dnia, podświetlanie w obie strony, Tab i Enter — bez zmian względem F06.
4. W rogu mapy podpis „© Współtwórcy OpenStreetMap” z odnośnikiem do https://www.openstreetmap.org/copyright (wymóg licencji ODbL).
5. Gdy kafelek się nie wczyta (brak internetu, blokada), zostaje pod spodem dotychczasowa siatka, a pinezki i linie działają; app.js usuwa niewczytany obrazek tak jak zdjęcia (A4), bez skryptów w atrybutach (CSP).
6. Tekst pod mapą: „Mapa: OpenStreetMap. Trasa łączy punkty liniami prostymi w kolejności z planu, osobno dla każdego dnia. Odległości i czasy przejazdu nie są wyznaczane.”
7. „O danych” ma nowy punkt: „Mapa w podróży pochodzi z OpenStreetMap. Przy jej wyświetlaniu serwery OpenStreetMap Foundation widzą Twój adres IP i pokazany fragment mapy, ale nie Twój plan ani zapisane miejsca.”

## Dane
Nie zmienia danych użytkownika. Do serwerów OSM trafiają tylko adresy kafelków (przybliżenie i fragment mapy) oraz to, co przeglądarka wysyła z każdym obrazkiem (adres IP, nagłówek Referer z samym adresem strony, bez ścieżki: `strict-origin`). CSP: `img-src` dostaje `https://tile.openstreetmap.org`; `connect-src 'none'` zostaje.

## Kryteria akceptacji
- F09-KA1 [test]: Gdy dzień 1 ma Koloseum (1) i Panteon (2), to panel ma kafelki `https://tile.openstreetmap.org/z/x/y.png` pokrywające cały obszar mapy, a obie pinezki leżą wewnątrz panelu z marginesem.
- F09-KA2 [test]: Rzut Mercatora jest zgodny z kafelkami: punkt o współrzędnych lewego górnego rogu kafelka wypada dokładnie w lewym górnym rogu tego kafelka na panelu.
- F09-KA3 [test]: Numery pinezek odpowiadają kolejności w planie dnia po zmianie podkładu (N3); jeden punkt jest na środku panelu.
- F09-KA4 [test]: Panel ma podpis „© Współtwórcy OpenStreetMap” z odnośnikiem do strony praw autorskich OSM.
- F09-KA5 [test]: CSP pozwala na obrazki tylko z `'self'`, `upload.wikimedia.org` i `tile.openstreetmap.org`; `connect-src 'none'`; aplikacja nie ma żądań `fetch` ani innych połączeń (N1).
- F09-KA6 [test, ręcznie]: Bez internetu (albo z zablokowanym `tile.openstreetmap.org`) widać siatkę, pinezki i linie, a klawiatura działa; z internetem widać ulice Rzymu pod pinezkami.
- F09-KA7 [test]: „O danych” wymienia OpenStreetMap i to, co widzi (adres IP, fragment mapy).

## Przypadki brzegowe i błędy
- Punkty bardzo daleko od siebie (Rzym i Dolomity): małe przybliżenie, wszystkie pinezki w panelu.
- Punkty w jednym miejscu: przybliżenie 15, wszystkie na środku.
- Punkt bez współrzędnych: jak w F06 (tekst pod mapą).
- Najwyżej kilkanaście kafelków na widok; bez wczytywania z wyprzedzeniem (zasady OSM).

## Ochrona danych
P0. Nowa usługa zewnętrzna: OpenStreetMap Foundation (kafelki). Przed publikacją: dopisać ją do listy usług w specyfikacji (sekcja 7) i w docs/plan.md, sekcja 2; właścicielka czyta politykę prywatności OSMF (bramka prawdziwych danych). Testy na zestawie testowym F00.

## Zmiany istniejących testów (za zgodą właścicielki, 01.12.2026)
- `tests/bezpieczenstwo.test.js`: oczekiwana CSP z `https://tile.openstreetmap.org` w `img-src`.
- `tests/mapa.test.js`: testy rzutu „cos(szerokości)” zastąpione testami rzutu Mercatora; tekst OPIS_MAPY z pkt 6; zostaje sprawdzenie siatki (teraz pod kafelkami).
- `tests/odkrywaj.test.js`, KA8: „O danych” wymienia też OpenStreetMap.

## Poza zakresem tej karty
Przesuwanie i przybliżanie mapy (biblioteka Leaflet), trasy po ulicach, odległości i czasy przejazdu (serwis tras), mapa na innych ekranach, kafelki od firm z kluczem API.
