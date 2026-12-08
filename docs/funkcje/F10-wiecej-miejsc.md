# F10 · Więcej miejsc: Paryż, Praga i Wiedeń
**Status:** zbudowana 08.12.2026 · **Priorytet:** MVP-2 (dodane 08.12.2026, DEC-29) · **Złożoność:** niska → poziom Średni — tylko dane katalogu, ale zdjęcia z licencjami i zmiany istniejących testów
**Zależy od:** F00 · **Źródło:** właścicielka (08.12.2026), DEC-29

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Miejsce), DEC-8, DEC-13, DEC-22, DEC-29 · src/dane/katalog.js · docs/plan.md, sekcja 2 (Wikimedia Commons: standardowe szerokości miniatur)

## Cel
Katalog ma więcej miejsc: dochodzą 3 nowe kierunki z 8 miejscami w każdym. Wszystkie funkcje (Odkrywaj, Szukaj, losowanie, „Zaplanuj za mnie”, mapa) działają z nimi bez zmian w kodzie.

## Zachowanie
1. Katalog ma 65 miejsc i 8 kierunków. Do Rzymu, Lizbony, Krakowa, Barcelony i Dolomitów dochodzą Paryż (Francja), Praga (Czechy) i Wiedeń (Austria), dopisane na końcu list.
2. Każdy nowy kierunek ma 8 miejsc: 7 atrakcji i 1 ogólne miejsce z jedzeniem albo kawiarnią, bez nazwy firmy (DEC-8). Opisy są napisane dla aplikacji, mają do 200 znaków, a współrzędne pochodzą z artykułów Wikipedii.
3. Zdjęcia pochodzą z Wikimedia Commons. Autor i licencja są odczytane z danych pliku (DEC-13). Ogólne miejsca z jedzeniem i kawiarnią nie mają zdjęcia, więc karta pokazuje ikonę (A4). Pliki w domenie publicznej i na licencji FAL zastąpiono plikami na licencjach CC, bo podpis wymaga licencji z adresem (DEC-22). Dochodzą licencje CC BY-SA 2.0 de i CC BY-SA 2.5.
4. Nowe kierunki mają zdjęcie i krótki tekst na Odkrywaj, są w liście kierunków w formularzu podróży, a ich kraje w filtrze Szukaj.

## Dane
Tylko katalog (`src/dane/katalog.js`). Dane użytkownika bez zmian (N2, N5). Żadnych nowych żądań sieciowych poza miniaturami z `upload.wikimedia.org` (N1).

## Kryteria akceptacji
- F10-KA1 [test]: Katalog ma 65 miejsc i 8 kierunków, a lista kierunków kończy się na Paryżu, Pradze i Wiedniu.
- F10-KA2 [test]: Paryż, Praga i Wiedeń mają po 8 miejsc z właściwym krajem, opisem do 200 znaków i współrzędnymi. Każde zdjęcie ma autora i licencję z adresem jej tekstu.
- F10-KA3 [ręcznie]: Na Odkrywaj widać 8 kierunków, a liczby z katalogu to 65 miejsc i 8 kierunków. W Szukaj „wieden” daje 8 miejsc ze zdjęciami. W szczegółach Mostu Karola jest podpis zdjęcia z odnośnikiem do licencji CC BY-SA 2.0 de.

## Zmiany istniejących testów (za zgodą właścicielki, 08.12.2026)
- `tests/katalog.test.js`, `tests/odkrywaj.test.js`, `tests/podroze.test.js`, `tests/szukaj.test.js`: liczby katalogu 41 → 65 miejsc, 5 → 8 kierunków, 4 → 7 krajów.
- `tests/losowanie.test.js` (F08-KA5, F08-KA9) i `tests/planowanie.test.js` (F07-KA6): przykładem kierunku spoza katalogu jest „Oslo” („Oslo, Norwegia”, „Norwegia”), a nie Paryż. Sprawdzane zachowanie jest bez zmian.

## Poza zakresem tej karty
Miejsca pobierane na żywo z Wikipedii albo Wikidaty (DEC-29: „Później”), więcej miejsc w obecnych kierunkach, Florencja, Neapol i inne miasta, zdjęcia skopiowane do repozytorium.
