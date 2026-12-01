// F06 · Mapa trasy: rzut współrzędnych na schemat i dane panelu mapy. Czyste funkcje, bez DOM.
// Od F09 (DEC-26) pod pinezkami jest podkład z kafelków OpenStreetMap; trasy to nadal linie proste, bez serwisu tras.
import { planDnia } from "./stan.js";
import { liczbaDni } from "./daty.js";

/** Rozmiar schematu w jednostkach SVG (viewBox). Panel zachowuje te proporcje przy każdej szerokości. */
export const SZEROKOSC = 600;
export const WYSOKOSC = 440;
/** Margines od krawędzi, żeby pinezki i ich obszar kliknięcia mieściły się w panelu. */
export const MARGINES = 56;

/** Rozmiar kafelka OpenStreetMap w pikselach i zakres przybliżeń (F09, DEC-26). */
export const KAFELEK = 256;
export const ZOOM_MAX = 17;
export const ZOOM_JEDEN_PUNKT = 15;
export const ZOOM_MIN = 1;

/** Rozpiętość mniejsza niż ta (w pikselach przy ZOOM_MAX) to „jedno miejsce”. */
const ZERO = 1e-6;

/**
 * Rzut Mercatora (ten sam co kafelków OpenStreetMap): współrzędne → piksele „świata” przy przybliżeniu `zoom`.
 * Lewy górny róg kafelka (x, y) przy przybliżeniu z to piksel (x · 256, y · 256).
 */
export function pikselSwiata([szer, dl], zoom) {
  const n = KAFELEK * 2 ** zoom;
  const rad = (szer * Math.PI) / 180;
  return {
    x: ((dl + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n
  };
}

/** Adres kafelka OpenStreetMap (jedyny dozwolony w CSP obok Wikimedia, DEC-26). */
export const adresKafelka = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;

/**
 * Układ mapy dla punktów (F09): największe przybliżenie (do ZOOM_MAX), przy którym punkty mieszczą się
 * w panelu z marginesem; środek obszaru punktów na środku panelu. Jednostki panelu = piksele kafelków.
 * Zwraca { zoom, punkty: [{ x, y }], kafelki: [{ z, x, y, lewo, gora, adres }] } albo null bez punktów.
 */
export function ukladMapy(wspolrzedne, { szerokosc = SZEROKOSC, wysokosc = WYSOKOSC, margines = MARGINES } = {}) {
  if (!wspolrzedne.length) return null;
  const [polX, polY] = [szerokosc - 2 * margines, wysokosc - 2 * margines];
  const rozpietosc = (z) => {
    const px = wspolrzedne.map((w) => pikselSwiata(w, z));
    const xs = px.map((p) => p.x);
    const ys = px.map((p) => p.y);
    return { px, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  };
  const najblizej = rozpietosc(ZOOM_MAX);
  const jedno = najblizej.maxX - najblizej.minX < ZERO && najblizej.maxY - najblizej.minY < ZERO;
  let zoom = jedno ? ZOOM_JEDEN_PUNKT : ZOOM_MAX;
  let r = jedno ? rozpietosc(zoom) : najblizej;
  while (!jedno && zoom > ZOOM_MIN && (r.maxX - r.minX > polX || r.maxY - r.minY > polY)) r = rozpietosc(--zoom);
  // Przesunięcie: piksel świata → jednostka panelu.
  const odX = (r.minX + r.maxX) / 2 - szerokosc / 2;
  const odY = (r.minY + r.maxY) / 2 - wysokosc / 2;
  const punkty = r.px.map((p) => ({ x: jedno ? szerokosc / 2 : p.x - odX, y: jedno ? wysokosc / 2 : p.y - odY }));
  const ile = 2 ** zoom;
  const kafelki = [];
  for (let ty = Math.floor(odY / KAFELEK); ty * KAFELEK < odY + wysokosc; ty++) {
    if (ty < 0 || ty >= ile) continue;
    for (let tx = Math.floor(odX / KAFELEK); tx * KAFELEK < odX + szerokosc; tx++) {
      const x = ((tx % ile) + ile) % ile; // poza 180° mapa powtarza się w poziomie
      kafelki.push({ z: zoom, x, y: ty, lewo: tx * KAFELEK - odX, gora: ty * KAFELEK - odY, adres: adresKafelka(zoom, x, ty) });
    }
  }
  return { zoom, punkty, kafelki };
}

/**
 * Położenie punktów w panelu: rzut Mercatora dopasowany do panelu (F09; w F06 rzut równoodległościowy).
 * Północ u góry; jeden punkt albo punkty w jednym miejscu → środek panelu.
 * `wspolrzedne`: [[szerokość, długość], ...] → [{ x, y }, ...] w tej samej kolejności.
 */
export function rzut(wspolrzedne, opcje = {}) {
  return ukladMapy(wspolrzedne, opcje)?.punkty ?? [];
}

/** Wybór „Pokaż”: numer dnia albo „wszystko” (Cała podróż). Dzień spoza podróży (np. po skróceniu) → „wszystko”. */
export function pokazMapy(p, wartosc) {
  const n = Number(wartosc);
  return Number.isInteger(n) && n >= 1 && n <= liczbaDni(p) ? n : "wszystko";
}

/**
 * Punkty do pokazania przy wyborze `pokaz`: [{ id, nazwa, dzien, numer, wsp }].
 * Dzień: jego punkty z numerami z planDnia (N3). „Cała podróż”: wszystkie dni po kolei,
 * potem „Do zaplanowania” (dzien 0, numer null). „Miejsce niedostępne” nie ma współrzędnych.
 */
export function wpisyMapy(p, pokaz) {
  const dni = pokaz === "wszystko" ? [...Array.from({ length: liczbaDni(p) }, (_, i) => i + 1), 0] : [pokaz];
  return dni.flatMap((dzien) =>
    planDnia(p, dzien).map(({ punkt, miejsce: m, numer }) => ({
      id: punkt.miejsce,
      nazwa: m?.nazwa ?? "Miejsce niedostępne",
      dzien,
      numer,
      wsp: m?.wsp ?? null
    }))
  );
}

/** Czy wpis ma poprawne współrzędne (dwie skończone liczby). */
const maWspolrzedne = (w) =>
  Array.isArray(w.wsp) && w.wsp.length === 2 && w.wsp.every((v) => typeof v === "number" && Number.isFinite(v));

/**
 * Dane panelu z wpisów: pinezki z położeniem, linie tras i nazwy bez współrzędnych.
 * - pinezki: [{ id, nazwa, dzien, numer, x, y }] w kolejności wpisów (też kolejność listy pod mapą),
 * - trasy: [{ dzien, punkty: [{ x, y }] }] osobno dla każdego dnia, w kolejności planu, tylko gdy dzień ma ≥ 2 pinezki,
 * - brak: nazwy punktów bez współrzędnych (F06-KA5),
 * - kafelki: podkład OpenStreetMap pod pinezkami (F09).
 */
export function danePanelu(wpisy) {
  const zWsp = wpisy.filter(maWspolrzedne);
  const uklad = ukladMapy(zWsp.map((w) => w.wsp));
  const polozenia = uklad?.punkty ?? [];
  const pinezki = zWsp.map(({ wsp, ...w }, i) => ({ ...w, ...polozenia[i] }));
  const dni = [...new Set(pinezki.filter((x) => x.dzien > 0).map((x) => x.dzien))];
  const trasy = dni
    .map((dzien) => ({ dzien, punkty: pinezki.filter((x) => x.dzien === dzien).map(({ x, y }) => ({ x, y })) }))
    .filter((t) => t.punkty.length > 1);
  return { pinezki, trasy, brak: wpisy.filter((w) => !maWspolrzedne(w)).map((w) => w.nazwa), kafelki: uklad?.kafelki ?? [] };
}

/** Kliknięcie pinezki albo punktu listy: podświetla go, a drugie kliknięcie tego samego zdejmuje podświetlenie. */
export const przelaczPodswietlenie = (aktywny, klucz) => (aktywny === klucz ? null : klucz);
