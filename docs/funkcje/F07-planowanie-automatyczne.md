# F07 · Planowanie automatyczne („Zaplanuj za mnie”)
**Status:** do zrobienia · **Priorytet:** MVP-2 (przeniesione z „Później” 01.12.2026, DEC-27) · **Złożoność:** wysoka → poziom Wysoki — dobór i rozkład z wieloma przypadkami brzegowymi, cofanie zmian
**Zależy od:** F05, F08 (`kierunekZKatalogu`, `czyJesienZima`) · **Źródło:** właścicielka (01.12.2026), prototyp („Zaplanuj automatycznie”), DEC-27

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 5 (E7), sekcja 6 (Podróż, Punkt planu), sekcja 7 (N1, N2, N3, N5), DEC-10, DEC-25, DEC-27 · prototyp.html: `runAuto()`, `nearestChain()` · src/stan.js · src/widoki/plan.js · src/widoki/dodaj-miejsca.js

## Cel
Jednym kliknięciem rozłożyć miejsca podróży na dni i dobrać brakujące z katalogu, a potem móc wszystko zmienić albo cofnąć.

## Zachowanie
1. E7, obok „+ Dodaj miejsca”: lista „Atrakcji dziennie” (1–6, domyślnie 3) i przycisk „Zaplanuj za mnie”. Pod nimi jedno zdanie: „Rozkłada miejsca z „Do zaplanowania” na dni i dobiera brakujące z katalogu. Potem wszystko możesz zmienić.”
2. Pojemność dnia: wybrana liczba minus punkty, które już są w tym dniu. Punkty już przypisane do dni zostają na swoich miejscach i w swojej kolejności.
3. Dobór: gdy wolnych miejsc w dniach jest więcej niż punktów w „Do zaplanowania”, aplikacja dobiera brakujące miejsca z katalogu dla kierunku podróży (dopasowanie jak w F08), spośród tych, których nie ma w podróży. Kolejność: najpierw zapisane (♥), potem — gdy podróż zaczyna się od października do marca — oznaczone „na jesień i zimę”, potem popularne, potem pozostałe; w każdej grupie w kolejności katalogu. Dobrane miejsca nie trafiają do Zapisanych (N2).
4. Rozkład: wszystkie punkty z „Do zaplanowania” (dotychczasowe i dobrane) układane są w łańcuch „najbliższy sąsiad” (od pierwszego na liście, za każdym razem najbliższy z pozostałych; punkty bez współrzędnych na końcu) i przypisywane do dni po kolei, na koniec dnia, aż dzień się zapełni. Co się nie zmieści, zostaje w „Do zaplanowania”.
5. Komunikat nad planem, np. „Dobrano z katalogu 4 miejsca. Rozłożono na dni 7 miejsc: najwyżej 3 dziennie, a miejsca leżące blisko siebie trafiły do tego samego dnia. Każdy punkt możesz przesunąć, przenieść albo usunąć.” oraz, gdy trzeba, „Nie zmieściło się 2 miejsca. Zwiększ liczbę atrakcji dziennie.” albo „W katalogu nie ma miejsc dla kierunku „Paryż”, więc rozłożono tylko Twoje miejsca.”
6. Obok komunikatu przycisk „Cofnij”: przywraca podróż sprzed kliknięcia (dni, kolejność, „Do zaplanowania”, bez dobranych miejsc). Cofnąć można ostatnie „Zaplanuj za mnie”, dopóki nie zmienię niczego innego w tej podróży i nie wyjdę z ekranu.
7. Nic do zrobienia: „Dni są już pełne (najwyżej 3 dziennie). Zwiększ liczbę atrakcji dziennie.” albo „Nie ma czego rozkładać, a w katalogu nie ma miejsc dla kierunku „…”.”; podróż się nie zmienia.

## Dane
Zmienia Punkt planu (dzień, pozycja) i tworzy punkty dla dobranych miejsc, jak „Dodaj” w E8 (F05). Bez nowych pól w danych. Kopia do „Cofnij” jest tylko w pamięci strony, nie w `localStorage`. Bez żądań sieciowych (N1).

## Kryteria akceptacji
- F07-KA1 [test]: Gdy „Testowy wyjazd: Rzym” (3 dni, Koloseum, Panteon i Trevi w „Do zaplanowania”) ma „Atrakcji dziennie: 3” i kliknę „Zaplanuj za mnie”, to każdy z 3 dni ma 3 punkty, „Do zaplanowania” jest puste, a 6 dobranych miejsc pochodzi z Rzymu i nie było wcześniej w podróży.
- F07-KA2 [test]: Dobór w grudniu: najpierw zapisane miejsca z Rzymu spoza podróży, potem oznaczone „na jesień i zimę”, potem popularne; dobrane miejsca nie są w Zapisanych (N2).
- F07-KA3 [test]: Punkty już przypisane do dni zostają na swoich miejscach i z tymi samymi numerami; nowe trafiają na koniec dnia; numery w dniach są od 1 bez luk, a mapa pokazuje te same numery (N3).
- F07-KA4 [test]: Miejsca leżące blisko siebie trafiają do tego samego dnia: łańcuch „najbliższy sąsiad” na znanych współrzędnych daje oczekiwaną kolejność; punkt bez współrzędnych jest na końcu.
- F07-KA5 [test]: „Cofnij” przywraca podróż dokładnie sprzed kliknięcia (porównanie danych) i usuwa dobrane miejsca; po innej zmianie w podróży „Cofnij” znika.
- F07-KA6 [test]: Kierunek spoza katalogu („Oslo”; do F10 „Paryż”, DEC-29): nic nie jest dobierane, punkty z „Do zaplanowania” są rozłożone, komunikat mówi o braku miejsc w katalogu. Dni pełne: podróż bez zmian i komunikat.
- F07-KA7 [test, ręcznie]: Po „Zaplanuj za mnie” i odświeżeniu strony plan jest taki sam (N5); planowanie nie wysyła żądań sieciowych (N1).

## Przypadki brzegowe i błędy
- Mniej miejsc w katalogu niż wolnych miejsc w dniach: dobiera wszystkie dostępne, komunikat „W katalogu zabrakło kolejnych miejsc dla „Rzym”.”
- Podróż bez dat (liczba dni ze szkicu): działa tak samo, bez pierwszeństwa pory roku.
- Błąd zapisu w przeglądarce: komunikat o błędzie, podróż bez zmian, bez „Cofnij”.
- Szybkie podwójne kliknięcie: drugie kliknięcie nic nie dobiera, jeśli dni są pełne; nigdy nie dubluje punktów.

## Ochrona danych
P0. Brak danych osobowych. Testy na zestawie testowym F00 i fikcyjnych kopiach podróży.

## Poza zakresem tej karty
Pamiętanie miejsc usuniętych z podróży, żeby nie wracały przy kolejnym planowaniu (wymaga nowego pola w danych, sekcja 6); godziny i czasy przejazdu; planowanie kilku podróży naraz; dobór spoza katalogu.
