// F08 · Losowanie miejsc i podpowiedzi z kierunku podróży: KA1–KA6 i przypadki brzegowe.
// Dane: podróż „Testowy wyjazd: Rzym” z zestawu testowego F00 (04–06.12.2026; Koloseum, Panteon i Trevi już w podróży)
// i fikcyjne kopie tej podróży z innym kierunkiem albo innymi datami.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { wczytaj, zatwierdz, atrapaPamieci } from "../src/magazyn.js";
import { dodajPunkty, podroz } from "../src/stan.js";
import {
  widokDodawania, listaDodawania, przyciskiDodawania, wylosujMiejsca, kierunekZKatalogu, czyJesienZima,
  opisLosowania, komunikatLosowania, losujWOknie, LICZBA_LOSOWANYCH
} from "../src/widoki/dodaj-miejsca.js";
import { MIEJSCA, miejsce } from "../src/dane/katalog.js";
import { zestawTestowy } from "../src/dane/zestaw-testowy.js";

const tekst = (b) => b.toString();
const ID = "p-test-rzym";
const W_PODROZY = ["rzym-koloseum", "rzym-panteon", "rzym-trevi"];

function start() {
  const pamiec = atrapaPamieci();
  zatwierdz(pamiec, true, zestawTestowy());
  const { stan, trwaly } = wczytaj(pamiec);
  return { pamiec, stan, trwaly, p: podroz(stan, ID) };
}

/** Powtarzalna „losowość”: kolejne liczby z listy, w kółko. */
function losowanie(...liczby) {
  let i = 0;
  return () => liczby[i++ % liczby.length];
}

/** Nazwy w grupach E8: { "Z kierunku: Rzym": [...], "Inne miejsca": [...] }. */
function grupy(kod) {
  const wynik = {};
  for (const czesc of kod.split('<h3 class="grupa-dodawania">').slice(1)) {
    const tytul = czesc.slice(0, czesc.indexOf("</h3>"));
    wynik[tytul] = [...czesc.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]);
  }
  return wynik;
}

test("F08-KA1: E8 w podróży do Rzymu ma grupę „Z kierunku: Rzym” na górze, reszta w „Inne miejsca”", () => {
  const { stan, p } = start();
  const kod = tekst(listaDodawania(stan, p, "", new Set()));
  const g = grupy(kod);
  assert.deepEqual(Object.keys(g), ["Z kierunku: Rzym", "Inne miejsca"]);
  const rzym = MIEJSCA.filter((m) => m.miasto === "Rzym").map((m) => m.id);
  assert.deepEqual([...g["Z kierunku: Rzym"]].sort(), [...rzym].sort());
  assert.ok(g["Inne miejsca"].every((id) => miejsce(id).miasto !== "Rzym"));
  assert.equal(g["Inne miejsca"].length, MIEJSCA.length - rzym.length);
  // W grupie najpierw zapisane (♥), jak w F05.
  assert.deepEqual(g["Z kierunku: Rzym"].slice(0, 3).sort(), [...W_PODROZY].sort());
  // Wyszukiwanie filtruje obie grupy; pusta grupa nie ma nagłówka.
  assert.deepEqual(Object.keys(grupy(tekst(listaDodawania(stan, p, "lizbona", new Set())))), ["Inne miejsca"]);
  assert.deepEqual(Object.keys(grupy(tekst(listaDodawania(stan, p, "panteon", new Set())))), ["Z kierunku: Rzym"]);
  // Okno ma przycisk losowania i opis.
  const okno = tekst(widokDodawania(stan, p, "", new Set()));
  assert.match(okno, /<button type="button" class="btn" data-akcja="losuj-miejsca">[\s\S]*Wylosuj 3 miejsca<\/button>/);
  assert.match(okno, /Losuję z: Rzym · najpierw miejsca na jesień i zimę/);
});

test("F08-KA2: „Wylosuj 3 miejsca” zaznacza 3 różne miejsca z Rzymu spoza podróży; podróż bez zmian do „Dodaj”", () => {
  const { pamiec, stan, trwaly, p } = start();
  const przed = JSON.stringify(stan);
  const wybrane = new Set();
  for (const id of wylosujMiejsca(p, wybrane, losowanie(0.3, 0.8, 0.1, 0.6))) wybrane.add(id);
  assert.equal(wybrane.size, LICZBA_LOSOWANYCH);
  for (const id of wybrane) {
    assert.equal(miejsce(id).miasto, "Rzym", id);
    assert.ok(!W_PODROZY.includes(id), `${id} nie jest już w podróży`);
  }
  assert.equal(JSON.stringify(stan), przed, "losowanie nie zmienia podróży");
  assert.match(tekst(przyciskiDodawania(ID, wybrane.size)), />Dodaj \(3\)<\/button>/);
  const okno = tekst(listaDodawania(stan, p, "", wybrane));
  for (const id of wybrane) assert.match(okno, new RegExp(`data-id="${id}" checked>`));
  // Weryfikacja F08, W2 (zgoda właścicielki 01.12.2026): w komunikacie liczba z przycisku zamiast „(n)”.
  assert.equal(komunikatLosowania(p, 3), "Wylosowano 3 miejsca. Sprawdź je i kliknij „Dodaj (3)”.");
  assert.equal(komunikatLosowania(p, 3, 5), "Wylosowano 3 miejsca. Sprawdź je i kliknij „Dodaj (5)”.");

  // Dopiero „Dodaj (3)” zmienia podróż.
  const { stan: nowy, dodano } = dodajPunkty(stan, ID, [...wybrane]);
  assert.equal(dodano, 3);
  assert.ok(zatwierdz(pamiec, trwaly, nowy));
});

test("F08-KA3: grudzień → najpierw miejsca na jesień i zimę; lipiec albo brak dat → wszystkie z Rzymu", () => {
  const { p } = start();
  const sezonowe = MIEJSCA.filter((m) => m.miasto === "Rzym" && m.oznaczenia.includes("jesien-zima") && !W_PODROZY.includes(m.id))
    .map((m) => m.id);
  assert.ok(sezonowe.length >= 1 && sezonowe.length < 3, "test zakłada 1–2 wolne miejsca sezonowe w Rzymie");
  assert.equal(czyJesienZima(p), true);
  for (const liczby of [[0], [0.99], [0.5, 0.2], [0.7, 0.1, 0.9]]) {
    const wynik = wylosujMiejsca(p, new Set(), losowanie(...liczby));
    assert.deepEqual(wynik.slice(0, sezonowe.length).sort(), [...sezonowe].sort(), `losowanie ${liczby}`);
  }

  const lipiec = { ...p, start: "2026-07-10", koniec: "2026-07-12" };
  const bezDat = { ...p, start: null, koniec: null, dniSzkicu: 3 };
  for (const q of [lipiec, bezDat]) {
    assert.equal(czyJesienZima(q), false);
    assert.equal(opisLosowania(q), "Losuję z: Rzym");
    // Losowanie 0,99 nie zamienia niczego (j = i), więc wynik to pierwsze 3 wolne miejsca w kolejności katalogu:
    // bez pierwszeństwa sezonu na początku może być miejsce nieoznaczone „na jesień i zimę”.
    const wolne = MIEJSCA.filter((m) => m.miasto === "Rzym" && !W_PODROZY.includes(m.id)).map((m) => m.id);
    assert.deepEqual(wylosujMiejsca(q, new Set(), losowanie(0.99)), wolne.slice(0, 3));
    assert.ok(!sezonowe.includes(wolne[0]), "pierwsze wolne miejsce w katalogu nie jest sezonowe");
  }
  // W grudniu przy tym samym losowaniu sezonowe są pierwsze.
  assert.deepEqual(wylosujMiejsca(p, new Set(), losowanie(0.99)).slice(0, sezonowe.length), sezonowe);
  // Granice pory roku: październik i marzec tak, kwiecień i wrzesień nie.
  for (const [start, oczekiwane] of [["2026-10-01", true], ["2027-03-31", true], ["2026-04-01", false], ["2026-09-30", false]]) {
    assert.equal(czyJesienZima({ ...p, start }), oczekiwane, start);
  }
});

test("F08-KA4: zostały 2 miejsca → losuje 2; nie zostało nic → brak zmian i komunikat", () => {
  const { p } = start();
  const wolne = MIEJSCA.filter((m) => m.miasto === "Rzym" && !W_PODROZY.includes(m.id)).map((m) => m.id);
  const wybrane = new Set(wolne.slice(0, wolne.length - 2));
  const wynik = wylosujMiejsca(p, wybrane, losowanie(0.4));
  assert.equal(wynik.length, 2);
  assert.deepEqual([...wynik].sort(), wolne.slice(-2).sort());
  assert.equal(komunikatLosowania(p, 1), "Wylosowano 1 miejsce. Sprawdź je i kliknij „Dodaj (1)”.");

  const wszystkie = new Set(wolne);
  assert.deepEqual(wylosujMiejsca(p, wszystkie), []);
  assert.equal(komunikatLosowania(p, 0), "Wszystkie miejsca z kierunku Rzym są już w podróży albo zaznaczone.");
});

test("F08-KA5: kierunek spoza katalogu („Paryż”) → jedna lista jak dotąd, bez losowania", () => {
  const { stan, p } = start();
  const paryz = { ...p, kierunek: "Paryż" };
  assert.equal(kierunekZKatalogu(paryz), null);
  const kod = tekst(widokDodawania(stan, paryz, "", new Set()));
  assert.ok(!kod.includes("grupa-dodawania"), "bez grup");
  assert.ok(!kod.includes("losuj-miejsca"), "bez przycisku losowania");
  assert.match(kod, /Zapisane miejsca \(♥\) są na górze listy\./);
  assert.equal(policzPola(kod), MIEJSCA.length);
  assert.deepEqual(wylosujMiejsca(paryz, new Set()), []);
  assert.equal(kierunekZKatalogu({ ...p, kierunek: "" }), null);
});

function policzPola(kod) {
  return (kod.match(/data-zmiana="wybierz-miejsce"/g) ?? []).length;
}

test("F08-KA6 / N1: losowanie nie wysyła żądań; dodane wylosowane miejsca zostają po odświeżeniu (N5)", () => {
  const kod = fs.readFileSync(new URL("../src/widoki/dodaj-miejsca.js", import.meta.url), "utf8");
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(kod), "bez żądań sieciowych w E8");

  const { pamiec, stan, trwaly, p } = start();
  const wylosowane = wylosujMiejsca(p, new Set(), losowanie(0.2, 0.9));
  const { stan: nowy } = dodajPunkty(stan, ID, wylosowane);
  assert.ok(zatwierdz(pamiec, trwaly, nowy));
  const poOdswiezeniu = podroz(wczytaj(pamiec).stan, ID);
  const doZaplanowania = poOdswiezeniu.punkty.filter((pk) => pk.dzien === 0).map((pk) => pk.miejsce);
  for (const id of wylosowane) assert.ok(doZaplanowania.includes(id), id);
});

test("F08: kierunek bez polskich znaków i z inną wielkością liter pasuje do katalogu; podwójne losowanie bez powtórzeń", () => {
  const { p } = start();
  assert.equal(kierunekZKatalogu({ ...p, kierunek: "krakow" }), "Kraków");
  assert.equal(kierunekZKatalogu({ ...p, kierunek: "  RZYM " }), "Rzym");

  const wybrane = new Set();
  for (let i = 0; i < 2; i++) for (const id of wylosujMiejsca(p, wybrane, losowanie(0.5))) wybrane.add(id);
  const wolne = MIEJSCA.filter((m) => m.miasto === "Rzym" && !W_PODROZY.includes(m.id));
  assert.equal(wybrane.size, Math.min(2 * LICZBA_LOSOWANYCH, wolne.length));
});

test("F08: nazwa kierunku w nagłówku grupy jest tekstem, nie kodem strony", () => {
  const { stan, p } = start();
  // Kierunek dopasowany do katalogu to zawsze nazwa z katalogu; wpis użytkownika nie trafia do nagłówka.
  const kod = tekst(listaDodawania(stan, { ...p, kierunek: "rzym" }, "<img src=x>", new Set()));
  assert.ok(!kod.includes("<img src=x>"));
});

test("weryfikacja F08, W1: losowanie przy wpisanym haśle czyści hasło i wylosowane miejsca są widoczne i zaznaczone", () => {
  const { stan, p } = start();
  const przed = { idPodrozy: ID, fraza: "lizbona", wybrane: new Set(["lis-belem"]) };
  assert.ok(miejsce("lis-belem"), "miejsce z katalogu");
  const { okno, wylosowane } = losujWOknie(p, przed, losowanie(0.3, 0.6));
  assert.equal(okno.fraza, "");
  assert.equal(wylosowane.length, LICZBA_LOSOWANYCH);
  for (const id of przed.wybrane) assert.ok(okno.wybrane.has(id), "wcześniejszy wybór zostaje");
  assert.equal(okno.wybrane.size, przed.wybrane.size + wylosowane.length);
  assert.equal(przed.fraza, "lizbona", "stan okna przed losowaniem bez zmian");
  const kod = tekst(listaDodawania(stan, p, okno.fraza, okno.wybrane));
  for (const id of wylosowane) assert.match(kod, new RegExp(`data-id="${id}" checked>`), `${id} widoczne i zaznaczone`);
  assert.equal(komunikatLosowania(p, wylosowane.length, okno.wybrane.size),
    `Wylosowano 3 miejsca. Sprawdź je i kliknij „Dodaj (${okno.wybrane.size})”.`);
});
