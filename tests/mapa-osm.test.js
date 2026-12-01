// F09 · Prawdziwa mapa (podkład OpenStreetMap): KA1–KA7 i przypadki brzegowe.
// Dane: podróż „Testowy wyjazd: Rzym” z zestawu testowego F00; miejsca z katalogu.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { przypiszDoDnia, przesun, podroz, planDnia } from "../src/stan.js";
import {
  ukladMapy, pikselSwiata, adresKafelka, danePanelu, wpisyMapy, KAFELEK, ZOOM_MAX, ZOOM_JEDEN_PUNKT,
  SZEROKOSC, WYSOKOSC, MARGINES
} from "../src/mapa.js";
import { panelMapy, EKRAN_PODROZY, ADRES_PRAW_OSM } from "../src/widoki/plan.js";
import { widokStopki } from "../src/widoki/menu.js";
import { miejsce } from "../src/dane/katalog.js";
import { zestawTestowy } from "../src/dane/zestaw-testowy.js";

const ID = "p-test-rzym";
const KOLOSEUM = "rzym-koloseum";
const PANTEON = "rzym-panteon";
const kod = (b) => b.toString();
const ekran = (zmiany = {}) => ({ ...EKRAN_PODROZY, ...zmiany });

function dzien1(...dalej) {
  let s = zestawTestowy();
  for (const op of [(x) => przypiszDoDnia(x, ID, KOLOSEUM, 1), (x) => przypiszDoDnia(x, ID, PANTEON, 1), ...dalej]) {
    const w = op(s);
    s = w.stan ?? s;
  }
  return podroz(s, ID);
}

/** Kafelki z HTML: [{ adres, lewo, gora, szer, wys }] w procentach panelu; loading="lazy" od weryfikacji F09 (I3, zgoda właścicielki). */
function kafelkiZHtml(html) {
  return [...html.matchAll(/<img src="([^"]+)" alt="" loading="lazy" data-kafelek\s+style="left: ([-\d.]+)%; top: ([-\d.]+)%; width: ([\d.]+)%; height: ([\d.]+)%">/g)]
    .map(([, adres, l, g, s, w]) => ({ adres, lewo: +l, gora: +g, szer: +s, wys: +w }));
}

test("F09-KA1: dzień 1 (Koloseum, Panteon) → kafelki OSM pokrywają całą mapę, pinezki w panelu z marginesem", () => {
  const p = dzien1();
  const html = kod(panelMapy(p, ekran({ pokaz: "1" })));
  const k = kafelkiZHtml(html);
  assert.ok(k.length >= 4 && k.length <= 20, `${k.length} kafelków`);
  for (const t of k) assert.match(t.adres, /^https:\/\/tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/);
  // Pokrycie: lewy górny róg panelu i prawy dolny są w którymś kafelku.
  const pokrywa = (x, y) => k.some((t) => x >= t.lewo - 1e-6 && x <= t.lewo + t.szer + 1e-6 && y >= t.gora - 1e-6 && y <= t.gora + t.wys + 1e-6);
  for (const [x, y] of [[0, 0], [100, 0], [0, 100], [100, 100], [50, 50]]) assert.ok(pokrywa(x, y), `(${x}%, ${y}%)`);

  const d = danePanelu(wpisyMapy(p, 1));
  assert.equal(d.pinezki.length, 2);
  for (const { x, y } of d.pinezki) {
    assert.ok(x >= MARGINES - 1e-6 && x <= SZEROKOSC - MARGINES + 1e-6, `x = ${x}`);
    assert.ok(y >= MARGINES - 1e-6 && y <= WYSOKOSC - MARGINES + 1e-6, `y = ${y}`);
  }
  // Dwa miejsca w Rzymie blisko siebie → duże przybliżenie, nie więcej niż ZOOM_MAX.
  const u = ukladMapy([miejsce(KOLOSEUM).wsp, miejsce(PANTEON).wsp]);
  assert.ok(u.zoom >= 13 && u.zoom <= ZOOM_MAX, `zoom ${u.zoom}`);
});

test("F09-KA2: rzut zgodny z kafelkami — róg kafelka wypada w rogu tego kafelka na panelu", () => {
  // Lewy górny róg kafelka x=4378, y=3046 przy z=13 (okolice Rzymu): odwrotność rzutu Mercatora.
  const z = 13;
  const [tx, ty] = [4378, 3046];
  const n = 2 ** z;
  const dl = (tx / n) * 360 - 180;
  const szer = (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  const piks = pikselSwiata([szer, dl], z);
  assert.ok(Math.abs(piks.x - tx * KAFELEK) < 1e-6 && Math.abs(piks.y - ty * KAFELEK) < 1e-6);

  // W układzie panelu ten sam punkt leży w lewym górnym rogu kafelka (z, tx, ty).
  const u = ukladMapy([[szer, dl], [szer - 0.01, dl + 0.01]]);
  const kaf = u.kafelki.find((k) => k.x === tx && k.y === ty && k.z === u.zoom);
  if (u.zoom === z) {
    assert.ok(kaf, "kafelek w układzie");
    assert.ok(Math.abs(u.punkty[0].x - kaf.lewo) < 1e-6 && Math.abs(u.punkty[0].y - kaf.gora) < 1e-6);
  }
  // Ogólnie: dla każdego punktu i każdego kafelka położenie względem kafelka zgadza się z pikselem świata.
  const k0 = u.kafelki[0];
  const p0 = pikselSwiata([szer, dl], u.zoom);
  assert.ok(Math.abs((u.punkty[0].x - k0.lewo) - (p0.x - k0.x * KAFELEK)) < 1e-6);
  assert.ok(Math.abs((u.punkty[0].y - k0.gora) - (p0.y - k0.y * KAFELEK)) < 1e-6);
  assert.equal(adresKafelka(13, tx, ty), "https://tile.openstreetmap.org/13/4378/3046.png");
});

test("F09-KA3: numery pinezek zgodne z planem po zmianie podkładu (N3); jeden punkt na środku, przybliżenie 15", () => {
  const p = dzien1((s) => przesun(s, ID, PANTEON, -1));
  const d = danePanelu(wpisyMapy(p, 1));
  assert.deepEqual(d.pinezki.map((x) => [x.id, x.numer]), planDnia(p, 1).map((x) => [x.punkt.miejsce, x.numer]));
  assert.deepEqual(d.pinezki.map((x) => x.id), [PANTEON, KOLOSEUM]);

  const jeden = ukladMapy([miejsce(KOLOSEUM).wsp]);
  assert.equal(jeden.zoom, ZOOM_JEDEN_PUNKT);
  assert.deepEqual(jeden.punkty, [{ x: SZEROKOSC / 2, y: WYSOKOSC / 2 }]);
  assert.equal(ukladMapy([]), null);
});

test("F09-KA4: panel ma podpis „© Współtwórcy OpenStreetMap” z odnośnikiem do praw autorskich OSM", () => {
  const html = kod(panelMapy(dzien1(), ekran({ pokaz: "1" })));
  assert.equal(ADRES_PRAW_OSM, "https://www.openstreetmap.org/copyright");
  assert.match(html, /<p class="podpis-osm">© <a href="https:\/\/www\.openstreetmap\.org\/copyright" target="_blank" rel="noopener noreferrer">Współtwórcy OpenStreetMap<\/a><\/p>/);
  // Bez punktów nie ma mapy z kafelkami ani podpisu.
  const pusta = kod(panelMapy(podroz(zestawTestowy(), ID), ekran({ pokaz: "1" })));
  assert.equal(kafelkiZHtml(pusta).length, 0);
  assert.ok(!pusta.includes("podpis-osm"));
});

test("F09-KA5 / N1: CSP — obrazki tylko z siebie, Wikimedia i OSM; connect-src 'none'; brak połączeń w kodzie", () => {
  const strona = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const csp = strona.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  assert.equal(csp.match(/img-src ([^;]+)/)?.[1].trim(), "'self' https://upload.wikimedia.org https://tile.openstreetmap.org");
  assert.match(csp, /connect-src 'none'/);
  // Referrer-Policy nie usuwa nagłówka Referer (wymóg OSM), ale wysyła tylko adres strony.
  assert.match(strona, /<meta name="referrer" content="strict-origin">/);
  for (const plik of ["src/mapa.js", "src/widoki/plan.js", "src/app.js"]) {
    const tekst = fs.readFileSync(new URL(`../${plik}`, import.meta.url), "utf8");
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(tekst), plik);
  }
});

test("F09-KA6: kafelek, który się nie wczyta, usuwa app.js (data-kafelek); pod spodem zostaje siatka", () => {
  const app = fs.readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
  assert.match(app, /hasAttribute\("data-kafelek"\)/);
  const html = kod(panelMapy(dzien1(), ekran({ pokaz: "1" })));
  assert.ok(!/onerror/i.test(html), "bez skryptów w atrybutach (CSP)");
  assert.match(html, /<g class="siatka">/);
  const css = fs.readFileSync(new URL("../style.css", import.meta.url), "utf8");
  assert.match(css, /\.mapa:has\(\.kafelki img\) \.siatka \{ display: none; \}/);
  // Kafelki leżą pod liniami i pinezkami: w HTML są przed rysunkiem SVG.
  assert.ok(html.indexOf('class="kafelki"') < html.indexOf("<svg"));
  assert.ok(html.indexOf("<svg") < html.indexOf('class="pinezka'));
});

test("F09-KA7: „O danych” wymienia OpenStreetMap i to, co widzi", () => {
  const html = kod(widokStopki());
  assert.match(html, /Mapa w podróży pochodzi z OpenStreetMap\. Przy jej wyświetlaniu serwery OpenStreetMap Foundation widzą Twój adres IP i pokazany fragment mapy, ale nie Twój plan ani zapisane miejsca\./);
});

test("F09: punkty bardzo daleko (Rzym i Dolomity) → małe przybliżenie, wszystkie w panelu; najwyżej kilkanaście kafelków", () => {
  const ids = [KOLOSEUM, PANTEON, "dol-tre-cime", "dol-braies", "dol-seceda"];
  const u = ukladMapy(ids.map((id) => miejsce(id).wsp));
  assert.ok(u.zoom <= 8, `zoom ${u.zoom}`);
  for (const { x, y } of u.punkty) {
    assert.ok(x >= MARGINES - 1e-6 && x <= SZEROKOSC - MARGINES + 1e-6);
    assert.ok(y >= MARGINES - 1e-6 && y <= WYSOKOSC - MARGINES + 1e-6);
  }
  assert.ok(u.kafelki.length <= 12, `${u.kafelki.length} kafelków`);
  assert.equal(new Set(u.kafelki.map((k) => k.adres)).size, u.kafelki.length, "bez powtórzeń");
});

test("F09: style kafelków mapy dotyczą tylko .mapa — lista „jak to działa” na Odkrywaj (też .kafelki) zostaje w układzie strony", () => {
  const css = fs.readFileSync(new URL("../style.css", import.meta.url), "utf8");
  // Każda reguła z .kafelki i position: absolute musi zaczynać się od .mapa (błąd po F09: kafelki na E1 rozciągnięte na całą stronę).
  const reguly = [...css.matchAll(/\n([^{}\n]*\.kafelki[^{}\n]*)\{([^}]*)\}/g)];
  assert.ok(reguly.length >= 3);
  for (const [, selektor, cialo] of reguly) {
    if (/position:\s*absolute/.test(cialo)) assert.match(selektor.trim(), /^\.mapa /, selektor.trim());
  }
  // Lista na Odkrywaj ma własną regułę bez pozycjonowania.
  assert.match(css, /\n\.kafelki \{ display: grid;[^}]*\}/);
});
