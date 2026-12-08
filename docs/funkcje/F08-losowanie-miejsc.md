# F08 · Losowanie miejsc i podpowiedzi z kierunku podróży
**Status:** do zrobienia · **Priorytet:** MVP-2 (dodane 01.12.2026, DEC-25; rozszerzone 07.12.2026, DEC-28) · **Złożoność:** średnia → poziom Średni — logika wyboru i losowania z kilkoma przypadkami brzegowymi, bez nowych danych
**Zależy od:** F05 · **Źródło:** właścicielka (01.12.2026, 07.12.2026), DEC-25, DEC-28

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 5 (E8), sekcja 6 (Miejsce: miasto, oznaczenia; Podróż: kierunek, daty), sekcja 7 (N1, N2, N5), DEC-25 · src/widoki/dodaj-miejsca.js · design.md: okna, chipy, przyciski

## Cel
Gdy dodaję miejsca do podróży (np. do Rzymu), aplikacja podsuwa najpierw miejsca z kierunku tej podróży i umie wylosować kilka z nich, z uwzględnieniem pory roku z dat podróży.

## Zachowanie
1. E8 („Dodaj miejsca”) dzieli listę na dwie grupy, gdy kierunek podróży pasuje do miasta lub regionu z katalogu (bez względu na wielkość liter i polskie znaki): „Z kierunku: [kierunek]” na górze i „Inne miejsca” niżej. W każdej grupie najpierw zapisane (♥), potem alfabetycznie, jak dziś. Wyszukiwanie filtruje obie grupy; pusta grupa nie ma nagłówka.
   Dopisek DEC-28 (07.12.2026): kierunek dzielony jest na części po przecinkach; pasuje miasto lub region z katalogu, a gdy go nie ma — kraj z katalogu. „Okolice” to ten sam kraj. Miasto („Rzym”, „Rzym, Włochy”): „Z kierunku: Rzym”, potem „W okolicy: Włochy” (pozostałe miejsca z kraju, grupa tylko gdy są), potem „Inne miejsca”. Kraj („Włochy”): „Z kierunku: Włochy” (wszystkie miejsca z kraju), potem „Inne miejsca”. Miasto spoza katalogu ze znanym krajem („Neapol, Włochy”): „W okolicy: Włochy”, potem „Inne miejsca”.
2. Gdy kierunek nie pasuje do katalogu (ani miasto lub region, ani kraj, DEC-28), lista jest jak dziś (jedna grupa), a przycisku losowania nie ma.
3. Nad listą przycisk „Wylosuj 3 miejsca”. Kliknięcie zaznacza do 3 losowych miejsc z kierunku, które nie są w podróży i nie są jeszcze zaznaczone; licznik „Dodaj (n)” rośnie. Nic nie trafia do podróży bez kliknięcia „Dodaj (n)”. Losowanie bierze z pierwszej grupy (DEC-28): dla miasta tylko z miasta, dla kraju z całego kraju, dla „Neapol, Włochy” z grupy „W okolicy: Włochy”. Każde kolejne kliknięcie dolosowuje następne; odznaczenie działa jak dziś. Losowanie czyści pole „Szukaj w katalogu”, żeby wylosowane miejsca były widoczne na liście (weryfikacja F08, W1, decyzja właścicielki 01.12.2026).
4. Pora roku: gdy podróż ma daty, a jej pierwszy dzień wypada od października do marca, losowanie najpierw bierze miejsca oznaczone „na jesień i zimę”, a dopiero gdy ich zabraknie — pozostałe z kierunku. Bez dat albo od kwietnia do września: wszystkie miejsca z kierunku na równi. Pod przyciskiem krótka informacja, np. „Losuję z: Rzym · najpierw miejsca na jesień i zimę”.
5. Po losowaniu komunikat (toast): „Wylosowano 3 miejsca. Sprawdź je i kliknij „Dodaj (3)”.”, z liczbą z przycisku, np. „Dodaj (6)” po dwóch losowaniach (weryfikacja F08, W2). Gdy nie ma już czego losować: „Wszystkie miejsca z kierunku [kierunek] są już w podróży albo zaznaczone.”

## Dane
Nie tworzy nowych danych. Czyta Miejsce (miasto, oznaczenia) i Podróż (kierunek, data początku, punkty). Losowanie działa w przeglądarce, bez żądań sieciowych (N1). Zaznaczenie trzyma app.js jak dziś; zapis tylko przez „Dodaj (n)” (dodajPunkty, F05).

## Kryteria akceptacji
- F08-KA1 [test]: Gdy otworzę E8 w podróży „Testowy wyjazd: Rzym”, to pierwsza grupa ma nagłówek „Z kierunku: Rzym” i zawiera tylko miejsca z Rzymu; miejsca z innych kierunków są w grupie „Inne miejsca” (od DEC-28 miejsca z Dolomitów są w grupie „W okolicy: Włochy”, zgoda właścicielki 07.12.2026).
- F08-KA2 [test]: Gdy kliknę „Wylosuj 3 miejsca”, to zaznaczone są 3 różne miejsca z Rzymu, żadne z nich nie jest już w podróży, a przycisk pokazuje „Dodaj (3)”; podróż się nie zmienia, dopóki nie kliknę „Dodaj”.
- F08-KA3 [test]: Gdy podróż zaczyna się 04.12.2026, to losowanie bierze najpierw miejsca z Rzymu oznaczone „na jesień i zimę”; gdy podróż jest w lipcu albo nie ma dat, losuje ze wszystkich miejsc z Rzymu.
- F08-KA4 [test]: Gdy w kierunku zostały 2 miejsca do wylosowania, to losowanie zaznacza 2; gdy nie zostało żadne, nic się nie zmienia i widzę komunikat o braku miejsc.
- F08-KA5 [test]: Gdy kierunek podróży to „Oslo” (spoza katalogu; do F10 przykładem był Paryż, DEC-29), to E8 ma jedną listę jak dotąd i nie ma przycisku losowania.
- F08-KA6 [test, ręcznie]: Losowanie i dodawanie nie wysyłają żadnych żądań sieciowych (N1); po „Dodaj (3)” i odświeżeniu strony wylosowane miejsca są w „Do zaplanowania” (N5).
- F08-KA7 [test] (DEC-28): Gdy kierunek to „Rzym, Włochy”, to E8 ma grupy „Z kierunku: Rzym”, „W okolicy: Włochy” (tylko miejsca z Dolomitów) i „Inne miejsca”, a losowanie bierze tylko miejsca z Rzymu.
- F08-KA8 [test] (DEC-28): Gdy kierunek to „Włochy” (albo „wlochy”), to pierwsza grupa ma nagłówek „Z kierunku: Włochy” i zawiera wszystkie miejsca z Rzymu i Dolomitów; pod przyciskiem „Losuję z: Włochy”, a losowanie bierze tylko miejsca z Włoch.
- F08-KA9 [test] (DEC-28): Gdy kierunek to „Neapol, Włochy”, to E8 ma grupy „W okolicy: Włochy” i „Inne miejsca”, a losowanie bierze miejsca z Włoch; gdy kierunek to „Oslo, Norwegia” (do F10: „Paryż, Francja”, DEC-29), lista jest jak dotąd, bez losowania. „Zaplanuj za mnie” (F07) dla „Włochy” i „Rzym, Włochy” działa jak dotąd (bez dobierania z katalogu).

## Przypadki brzegowe i błędy
- Kierunek z inną wielkością liter albo bez polskich znaków („krakow”) pasuje do „Kraków”.
- Szybkie podwójne kliknięcie „Wylosuj”: najwyżej 6 zaznaczonych, bez powtórzeń.
- Losowanie w testach przez wstrzykiwaną funkcję losującą (wynik powtarzalny).

## Ochrona danych
P0. Brak danych osobowych. Testy na podróży „Testowy wyjazd: Rzym” z F00 i fikcyjnych podróżach w testach.

## Poza zakresem tej karty
Losowanie na Odkrywaj, kraj i wpis z przecinkiem w „Zaplanuj za mnie” (F07, DEC-28: Później), okolice liczone z odległości, automatyczne rozkładanie na dni (F07, Później), nowe miejsca spoza katalogu, pobieranie danych z internetu albo z modeli językowych (DEC-10, N1).
