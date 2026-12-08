# F11 · Kafelki planu do przeciągania
**Status:** zbudowana 08.12.2026 · **Priorytet:** MVP-2 (dodane 08.12.2026, DEC-30) · **Złożoność:** średnia → poziom Średni — zmienia sposób przenoszenia punktów z F05, bez zmian w danych
**Zależy od:** F05 · **Źródło:** właścicielka (08.12.2026), DEC-30

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 9 (klawiatura, obszar 44 px), sekcja 7 (N3, N5), DEC-30 · docs/funkcje/F05-plan-dni.md · src/stan.js (`przesun`, `wstawDoDnia`), src/widoki/plan.js, src/app.js

## Cel
Miejsca w planie podróży to kafelki, które przeciągam między „Do zaplanowania” i dniami. Nie trzeba już wybierać dnia z listy.

## Zachowanie
1. Każdy punkt w „Do zaplanowania” i w dniach jest kafelkiem z uchwytem ⠿. Myszą można chwycić cały kafelek, a palcem uchwyt (reszta kafelka przewija stronę). Przeciąganie działa bez biblioteki (Pointer Events).
2. Upuszczenie kafelka na dzień albo na „Do zaplanowania” wstawia go przed kafelkiem, nad którego środkiem jest kursor, albo na koniec, gdy jest niżej. W czasie przeciągania docelowa karta ma przerywaną ramkę, a nad miejscem wstawienia widać kreskę. Przy brzegu okna strona sama się przewija.
3. Listy „Przypisz do dnia…” i „Przenieś do…” znikają.
4. Klawiatura: ↑ i ↓ zamieniają kafelek z sąsiadem w dniu. Na brzegu dnia przechodzą do sąsiedniego dnia: ↑ z pierwszego miejsca na koniec poprzedniego dnia (z dnia 1 do „Do zaplanowania”), ↓ z ostatniego na początek następnego dnia. W „Do zaplanowania” jest tylko ↓ („Przesuń do dnia 1”), które wstawia punkt na początek dnia 1. Nieaktywna jest tylko ↓ przy ostatnim punkcie ostatniego dnia. Strzałka, która przechodzi do innego dnia, ma podpowiedź (np. „Na początek dnia 2”).
5. Numery pinezek na mapie i w planie zawsze odpowiadają nowej kolejności (N3). Plan zostaje po odświeżeniu (N5).

## Kryteria akceptacji
- F11-KA1 [test]: Przeciągnięcie Fontanny di Trevi z dnia 2 przed Koloseum w dniu 1 daje w dniu 1 kolejność Trevi 1, Koloseum 2, Panteon 3, a dzień 2 jest pusty. Upuszczenie w tym samym miejscu albo na dzień spoza podróży niczego nie zmienia.
- F11-KA2 [test]: ↓ przy punkcie z „Do zaplanowania” wstawia go na początek dnia 1, ↑ przy pierwszym punkcie dnia 2 przenosi go na koniec dnia 1, a ↓ przy ostatnim punkcie ostatniego dnia jest nieaktywna.
- F11-KA3 [test]: W planie nie ma list „Przypisz do dnia…” i „Przenieś do…”, a każdy dostępny punkt ma `data-przeciagnij` i uchwyt.
- F11-KA4 [ręcznie]: Myszą przeciągam Panteon z „Do zaplanowania” do dnia 1 i dostaje numer 1, także na mapie. Palcem przeciąga tylko uchwyt.

## Zmiany istniejących testów (DEC-30, decyzja właścicielki 08.12.2026)
`tests/plan.test.js`: asercje list „Przypisz do dnia…” i „Przenieś do…” zastąpione sprawdzeniem kafelka i strzałek. ↑ przy pierwszym i ↓ przy ostatnim punkcie dnia przechodzą teraz do sąsiedniego dnia, a nie są nieaktywne (F05-KA2 i testy brzegowe). Zmienił się też tekst w pustym dniu.

## Poza zakresem tej karty
Przeciąganie między podróżami, przeciąganie na mapie, animacje przesuwania sąsiednich kafelków.
