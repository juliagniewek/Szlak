// F07 · Planowanie automatyczne („Zaplanuj za mnie”, DEC-27): KA1–KA7 i przypadki brzegowe.
// Dane: podróż „Testowy wyjazd: Rzym” z zestawu testowego F00 (04–06.12.2026, 3 dni; Koloseum, Panteon i Trevi
// w „Do zaplanowania”, wszystkie trzy zapisane) i fikcyjne kopie tej podróży.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { wczytaj, zatwierdz, atrapaPamieci } from "../src/magazyn.js";
import { podroz, planDnia, przypiszDoDnia, przelaczZapis, czyZapisane } from "../src/stan.js";
import {
  zaplanujZaMnie, kandydaciDoDoboru, lancuchNajblizszych, komunikatPlanowania, liczbaAtrakcji,
  ATRAKCJI_OPCJE, ATRAKCJI_DOMYSLNIE
} from "../src/planowanie.js";
import { widokPodrozy, panelMapy, EKRAN_PODROZY, OPIS_PLANOWANIA } from "../src/widoki/plan.js";
import { danePanelu, wpisyMapy } from "../src/mapa.js";
import { miejsce } from "../src/dane/katalog.js";
import { zestawTestowy } from "../src/dane/zestaw-testowy.js";

const ID = "p-test-rzym";
const W_PODROZY = ["rzym-koloseum", "rzym-panteon", "rzym-trevi"];
const DZIS = "2026-11-26";
const kod = (b) => b.toString();
const zDniem = (stan, d) => planDnia(podroz(stan, ID), d).map((x) => x.punkt.miejsce);

/** Kopia zestawu z podmienionymi polami podróży testowej. */
function zPodroza(zmiany) {
  const s = zestawTestowy();
  return { ...s, podroze: s.podroze.map((p) => (p.id === ID ? { ...p, ...zmiany } : p)) };
}

test("F07: E7 ma „Atrakcji dziennie” (1–6, domyślnie 3) i przycisk „Zaplanuj za mnie” z opisem", () => {
  const html = kod(widokPodrozy(podroz(zestawTestowy(), ID), DZIS));
  assert.deepEqual(ATRAKCJI_OPCJE, [1, 2, 3, 4, 5, 6]);
  assert.equal(ATRAKCJI_DOMYSLNIE, 3);
  assert.match(html, /<label class="pokaz" for="pole-atrakcji">Atrakcji dziennie/);
  assert.match(html, /<option value="3" selected>3<\/option>/);
  assert.match(html, /<button type="button" class="btn" data-akcja="zaplanuj-za-mnie" data-id="p-test-rzym">Zaplanuj za mnie<\/button>/);
  assert.ok(html.includes(OPIS_PLANOWANIA));
  assert.ok(!html.includes("cofnij-planowanie"), "bez „Cofnij” przed planowaniem");
  assert.equal(liczbaAtrakcji("5"), 5);
  assert.equal(liczbaAtrakcji("9"), 3);
  assert.equal(liczbaAtrakcji("x"), 3);
});

test("F07-KA1: Rzym, 3 dni, 3 dziennie → każdy dzień ma 3 punkty, „Do zaplanowania” puste, 6 dobranych z Rzymu", () => {
  const stan = zestawTestowy();
  const wynik = zaplanujZaMnie(stan, ID, 3);
  assert.ok(wynik.zmieniono);
  assert.equal(wynik.dobrano, 6);
  assert.equal(wynik.rozlozono, 9);
  assert.equal(wynik.zostalo, 0);
  for (const d of [1, 2, 3]) assert.equal(zDniem(wynik.stan, d).length, 3, `dzień ${d}`);
  assert.equal(zDniem(wynik.stan, 0).length, 0);
  const nowe = podroz(wynik.stan, ID).punkty.map((pk) => pk.miejsce).filter((id) => !W_PODROZY.includes(id));
  assert.equal(nowe.length, 6);
  assert.ok(nowe.every((id) => miejsce(id).miasto === "Rzym"));
  assert.equal(new Set(podroz(wynik.stan, ID).punkty.map((pk) => pk.miejsce)).size, 9, "bez powtórzeń");
  assert.equal(komunikatPlanowania(podroz(stan, ID), wynik, 3),
    "Dobrano z katalogu 6 miejsc. Rozłożono na dni 9 miejsc: najwyżej 3 dziennie, a miejsca leżące blisko siebie trafiły do tego samego dnia. "
    + "Każdy punkt możesz przesunąć, przenieść albo usunąć.");
});

test("F07-KA2: dobór w grudniu — zapisane, potem „na jesień i zimę”, potem popularne; dobrane nie trafiają do Zapisanych (N2)", () => {
  let stan = zestawTestowy();
  stan = przelaczZapis(stan, "rzym-pincio", new Date("2026-11-21T10:00:00Z")).stan ?? stan;
  assert.ok(czyZapisane(stan, "rzym-pincio"));
  const p = podroz(stan, ID);
  assert.deepEqual(kandydaciDoDoboru(stan, p),
    ["rzym-pincio", "rzym-borghese", "rzym-awentyn", "rzym-forum", "rzym-zatybrze", "rzym-espresso"]);
  // Bez pierwszeństwa pory roku (lipiec): zapisane, popularne, pozostałe w kolejności katalogu.
  const lato = { ...p, start: "2026-07-10", koniec: "2026-07-12" };
  assert.deepEqual(kandydaciDoDoboru(stan, lato),
    ["rzym-pincio", "rzym-forum", "rzym-borghese", "rzym-awentyn", "rzym-zatybrze", "rzym-espresso"]);
  // 3 dni × 1 = 3 miejsca, a w „Do zaplanowania” są już 3: nic nie jest dobierane.
  assert.equal(zaplanujZaMnie(stan, ID, 1).dobrano, 0);
  // 3 dni × 2 = 6 miejsc, w „Do zaplanowania” 3: dobierane są 3 pierwsze z listy.
  const wynik = zaplanujZaMnie(stan, ID, 2);
  const dobrane = podroz(wynik.stan, ID).punkty.map((pk) => pk.miejsce).filter((id) => !W_PODROZY.includes(id));
  assert.deepEqual(dobrane.sort(), ["rzym-awentyn", "rzym-borghese", "rzym-pincio"]);
  const zapisanePrzed = stan.zapisane.map((z) => z.miejsce);
  assert.deepEqual(wynik.stan.zapisane.map((z) => z.miejsce), zapisanePrzed, "Zapisane bez zmian");
});

test("F07-KA3: punkty w dniach zostają z tymi samymi numerami; nowe na końcu dnia; numery od 1 bez luk, mapa ma te same (N3)", () => {
  let stan = zestawTestowy();
  stan = przypiszDoDnia(stan, ID, "rzym-trevi", 1).stan;
  stan = przypiszDoDnia(stan, ID, "rzym-koloseum", 1).stan;
  const wynik = zaplanujZaMnie(stan, ID, 3);
  const dzien1 = planDnia(podroz(wynik.stan, ID), 1);
  assert.deepEqual(dzien1.slice(0, 2).map((x) => [x.punkt.miejsce, x.numer]), [["rzym-trevi", 1], ["rzym-koloseum", 2]]);
  assert.equal(dzien1.length, 3);
  for (const d of [1, 2, 3]) {
    const p = podroz(wynik.stan, ID);
    assert.deepEqual(planDnia(p, d).map((x) => x.numer), planDnia(p, d).map((_, i) => i + 1), `dzień ${d}`);
    const mapa = danePanelu(wpisyMapy(p, d)).pinezki.map((x) => [x.id, x.numer]);
    assert.deepEqual(mapa, planDnia(p, d).map((x) => [x.punkt.miejsce, x.numer]), `mapa dnia ${d}`);
  }
  assert.match(kod(panelMapy(podroz(wynik.stan, ID), { ...EKRAN_PODROZY, pokaz: "1" })), /aria-label="Dzień 1, punkt 1: Fontanna di Trevi"/);
});

test("F07-KA4: łańcuch „najbliższy sąsiad” — bliskie miejsca obok siebie, punkt bez współrzędnych na końcu", () => {
  // Od Koloseum najbliżej jest Forum Romanum, od Forum — Fontanna di Trevi, potem Panteon.
  assert.deepEqual(lancuchNajblizszych(["rzym-koloseum", "rzym-trevi", "rzym-forum", "rzym-panteon"]),
    ["rzym-koloseum", "rzym-forum", "rzym-trevi", "rzym-panteon"]);
  // Miejsce z Lizbony przy rzymskich trafia na koniec łańcucha (najdalej), a miejsce spoza katalogu po nim.
  assert.deepEqual(lancuchNajblizszych(["rzym-koloseum", "nie-ma-takiego", "lis-belem", "rzym-forum"]),
    ["rzym-koloseum", "rzym-forum", "lis-belem", "nie-ma-takiego"]);
  assert.deepEqual(lancuchNajblizszych([]), []);
  // W planie: dzień 1 to Koloseum i jego najbliżsi sąsiedzi z łańcucha.
  const wynik = zaplanujZaMnie(zestawTestowy(), ID, 3);
  assert.deepEqual(zDniem(wynik.stan, 1), ["rzym-koloseum", "rzym-forum", "rzym-trevi"]);
});

test("F07-KA5: „Cofnij” przywraca podróż sprzed kliknięcia; po innej zmianie w podróży „Cofnij” znika", () => {
  // Cofanie robi app.js: zapisuje kopię podróży sprzed planowania i stan po nim (JSON), a „Cofnij” podmienia podróż na kopię.
  const stan = zestawTestowy();
  const przed = podroz(stan, ID);
  const wynik = zaplanujZaMnie(stan, ID, 3);
  const cofniety = { ...wynik.stan, podroze: wynik.stan.podroze.map((x) => (x.id === ID ? przed : x)) };
  assert.deepEqual(cofniety, stan, "dokładnie stan sprzed kliknięcia, bez dobranych miejsc");

  const app = fs.readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
  assert.match(app, /kopia: wynik\.zmieniono \? p : null/);
  assert.match(app, /pl\.po !== JSON\.stringify\(p\)/, "„Cofnij” tylko, gdy podróż jest taka jak po planowaniu");
  assert.match(app, /if \(pl\.kopia && !bezZmian\) return \{ \.\.\.ekranPodrozy, planowanie: null \}/);

  const html = kod(widokPodrozy(podroz(wynik.stan, ID), DZIS,
    { ...EKRAN_PODROZY, planowanie: { komunikat: "Rozłożono…", moznaCofnac: true } }));
  assert.match(html, /<div class="komunikat-planowania" role="status">/);
  assert.match(html, /data-akcja="cofnij-planowanie" data-id="p-test-rzym">Cofnij<\/button>/);
  const bez = kod(widokPodrozy(podroz(wynik.stan, ID), DZIS, { ...EKRAN_PODROZY, planowanie: { komunikat: "x", moznaCofnac: false } }));
  assert.ok(!bez.includes("cofnij-planowanie"));
});

test("F07-KA6: kierunek spoza katalogu → tylko rozkład Twoich miejsc; dni pełne → bez zmian i komunikat", () => {
  const paryz = zPodroza({ kierunek: "Oslo" });
  const wynik = zaplanujZaMnie(paryz, ID, 3);
  assert.ok(wynik.zmieniono);
  assert.equal(wynik.dobrano, 0);
  assert.ok(wynik.brakKatalogu);
  assert.equal(podroz(wynik.stan, ID).punkty.length, 3);
  assert.equal(zDniem(wynik.stan, 1).length, 3, "3 miejsca w pierwszym dniu (najbliższe sobie)");
  assert.match(komunikatPlanowania(podroz(paryz, ID), wynik, 3), /^W katalogu nie ma miejsc dla kierunku „Oslo”, więc rozłożono tylko Twoje miejsca\./);

  // Dni pełne: Rzym rozplanowany po 3 dziennie, potem „Zaplanuj za mnie” z 1 dziennie.
  const rzym = zaplanujZaMnie(zestawTestowy(), ID, 3).stan;
  const pelne = zaplanujZaMnie(rzym, ID, 1);
  assert.equal(pelne.zmieniono, false);
  assert.equal(pelne.stan, rzym);
  assert.ok(pelne.pelne);
  assert.equal(komunikatPlanowania(podroz(rzym, ID), pelne, 1), "Dni są już pełne (najwyżej 1 dziennie). Zwiększ liczbę atrakcji dziennie.");

  // Oslo (spoza katalogu od F10) bez miejsc w podróży: nic do zrobienia.
  const pusta = zPodroza({ kierunek: "Oslo", punkty: [] });
  const nic = zaplanujZaMnie(pusta, ID, 3);
  assert.equal(nic.zmieniono, false);
  assert.equal(komunikatPlanowania(podroz(pusta, ID), nic, 3), "Nie ma czego rozkładać, a w katalogu nie ma miejsc dla kierunku „Oslo”.");
});

test("F07-KA7 / N5 / N1: po planowaniu i odświeżeniu plan jest taki sam; planowanie nie wysyła żądań", () => {
  const pamiec = atrapaPamieci();
  zatwierdz(pamiec, true, zestawTestowy());
  const { stan, trwaly } = wczytaj(pamiec);
  const wynik = zaplanujZaMnie(stan, ID, 3);
  assert.ok(zatwierdz(pamiec, trwaly, wynik.stan));
  assert.deepEqual(podroz(wczytaj(pamiec).stan, ID), podroz(wynik.stan, ID));
  const kodPlanowania = fs.readFileSync(new URL("../src/planowanie.js", import.meta.url), "utf8");
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage/.test(kodPlanowania), "czyste funkcje, bez sieci i zapisu");
});

test("F07: za mało miejsc w katalogu → dobiera wszystkie dostępne, reszta wolnych miejsc zostaje; podwójne kliknięcie nie dubluje", () => {
  const stan = zestawTestowy();
  const wynik = zaplanujZaMnie(stan, ID, 6); // 18 miejsc, a w Rzymie jest 9
  assert.equal(wynik.dobrano, 6);
  assert.ok(wynik.zabraklo);
  assert.match(komunikatPlanowania(podroz(stan, ID), wynik, 6), /W katalogu zabrakło kolejnych miejsc dla „Rzym”\./);
  const drugi = zaplanujZaMnie(wynik.stan, ID, 6);
  assert.equal(drugi.zmieniono, false, "nic nowego do dobrania ani rozłożenia");
  assert.equal(new Set(podroz(wynik.stan, ID).punkty.map((pk) => pk.miejsce)).size, podroz(wynik.stan, ID).punkty.length);
  assert.match(komunikatPlanowania(podroz(wynik.stan, ID), drugi, 6), /^Nie ma czego rozkładać: lista „Do zaplanowania” jest pusta/);
});

test("F07: podróż bez dat (dni ze szkicu) działa tak samo, bez pierwszeństwa pory roku", () => {
  const bezDat = zPodroza({ start: null, koniec: null, dniSzkicu: 2 });
  const wynik = zaplanujZaMnie(bezDat, ID, 3);
  assert.equal(wynik.dobrano, 3);
  assert.equal(zDniem(wynik.stan, 1).length + zDniem(wynik.stan, 2).length, 6);
  const dobrane = podroz(wynik.stan, ID).punkty.map((pk) => pk.miejsce).filter((id) => !W_PODROZY.includes(id));
  assert.ok(dobrane.includes("rzym-forum"), "popularne przed sezonowymi, gdy nie ma dat");
});
