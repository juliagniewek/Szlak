---
title: "F08: kraj i okolice w oknie Dodaj miejsca osobno od dopasowania kierunku w F07"
author: Juliagniewek
date: 2026-12-07
branch: main
cost: { minutes: 10, tokens: 153855 }
id: l-a7ed0f09
scope: repo
status: active
src: agent
touches:
  - src/widoki/dodaj-miejsca.js
  - tests/losowanie.test.js
  - src/planowanie.js
---

## Decided
Okno „Dodaj miejsca” rozpoznaje kierunek nową funkcją `dopasowanieKierunku()` w `src/widoki/dodaj-miejsca.js`: dzieli wpis po przecinkach, najpierw szuka miasta lub regionu, potem kraju z katalogu (DEC-28). Funkcja `kierunekZKatalogu()` zostaje bez zmian, bo korzysta z niej `kandydaciDoDoboru()` w `src/planowanie.js`, a F07 ma zostać bez zmian.

## Tried and ruled out
„Okolice” liczone z odległości współrzędnych `wsp`: w tym katalogu dają to samo co ten sam kraj, a wymagałyby progu w kilometrach.

## Watch out
Zmiana `kierunekZKatalogu()` zmieniłaby też „Zaplanuj za mnie”. Przy kraju F07 mogłoby wtedy łączyć w jednym dniu odległe miejsca, np. z Rzymu i z Dolomitów.
