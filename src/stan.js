// Operacje na danych użytkownika (plan 5.2). Czyste funkcje: dostają stan i zwracają nowy,
// niczego nie zapisują i nie zmieniają przekazanego obiektu. Zapis robi app.js przez magazyn.js.
import { miejsce } from "./dane/katalog.js";
import { liczbaDni } from "./daty.js";

/** Czy miejsce jest zapisane (sercem). */
export function czyZapisane(stan, idMiejsca) {
  return stan.zapisane.some((z) => z.miejsce === idMiejsca);
}

/**
 * Zapisuje miejsce albo usuwa jego zapis (F02, sekcja 6: miejsce można zapisać tylko raz).
 * `teraz` to data zapisu (Date), podawana z zewnątrz, żeby testy były powtarzalne.
 * Zwraca { stan: nowy stan, zapisano: true = zapisane, false = usunięte }.
 * Nie dotyka podróży: usunięcie zapisu nie usuwa miejsca z podróży (N2).
 */
export function przelaczZapis(stan, idMiejsca, teraz) {
  if (czyZapisane(stan, idMiejsca)) {
    return {
      stan: { ...stan, zapisane: stan.zapisane.filter((z) => z.miejsce !== idMiejsca) },
      zapisano: false
    };
  }
  const zapis = { miejsce: idMiejsca, zapisano: teraz.toISOString() };
  // Nowy zapis na początku listy: przy tej samej dacie zapisu i tak jest pierwszy na E4.
  return { stan: { ...stan, zapisane: [zapis, ...stan.zapisane] }, zapisano: true };
}

/**
 * Zapisane miejsca z katalogu, najnowsze na górze (E4).
 * Zapis miejsca, którego nie ma już w katalogu, zostaje w danych, ale nie jest pokazywany (plan 5.4).
 */
export function zapisaneMiejsca(stan) {
  return stan.zapisane
    .map((z, i) => ({ z, i, m: miejsce(z.miejsce) }))
    .filter((x) => x.m)
    .sort((a, b) => Date.parse(b.z.zapisano) - Date.parse(a.z.zapisano) || a.i - b.i)
    .map((x) => x.m);
}

/** Licznik przy „Zapisane” w menu: tylko miejsca, które są w katalogu (plan 5.4). */
export function liczbaZapisanych(stan) {
  return stan.zapisane.filter((z) => miejsce(z.miejsce)).length;
}

/** Czy miejsce jest w którejś podróży (do komunikatu po usunięciu zapisu, N2). */
export function wPodrozy(stan, idMiejsca) {
  return stan.podroze.some((p) => p.punkty.some((pk) => pk.miejsce === idMiejsca));
}

// ---------- Podróże (F04) ----------

/** Podróż po identyfikatorze; undefined, gdy jej nie ma. */
export function podroz(stan, id) {
  return stan.podroze.find((p) => p.id === id);
}

/** Podróże do listy E6: najnowsza (data utworzenia) na górze. */
export function podrozeOdNajnowszej(stan) {
  return stan.podroze
    .map((p, i) => ({ p, i }))
    .sort((a, b) => (Date.parse(b.p.utworzono) || 0) - (Date.parse(a.p.utworzono) || 0) || a.i - b.i)
    .map((x) => x.p);
}

/** Podróże, w których jest dane miejsce (do okna E3). */
export function podrozeZMiejscem(stan, idMiejsca) {
  return stan.podroze.filter((p) => p.punkty.some((pk) => pk.miejsce === idMiejsca));
}

/** Nowy identyfikator podróży: czas + losowy przyrostek, np. „p-mi8x2k1c-4f2a” (plan 5.2). */
export function nowyIdPodrozy(teraz = new Date(), losowa = Math.random) {
  return `p-${teraz.getTime().toString(36)}-${losowa().toString(36).slice(2, 6).padEnd(4, "0")}`;
}

/**
 * Tworzy podróż z danych po walidacji (walidujPodroz). `id` nadaje formularz przy otwarciu,
 * więc drugie kliknięcie „Utwórz podróż” z tym samym id nie tworzy drugiej podróży.
 * `miejsca` (id z katalogu) trafiają do „Do zaplanowania” (dzien: 0), każde najwyżej raz.
 * Zwraca { stan, utworzono }.
 */
export function utworzPodroz(stan, dane, { id, teraz, miejsca = [] }) {
  if (podroz(stan, id)) return { stan, utworzono: false };
  const nowa = {
    id,
    nazwa: dane.nazwa,
    kierunek: dane.kierunek,
    start: dane.start,
    koniec: dane.koniec,
    dniSzkicu: dane.dniSzkicu,
    opis: dane.opis,
    utworzono: teraz.toISOString(),
    punkty: [...new Set(miejsca)].map((m) => ({ miejsce: m, dzien: 0 }))
  };
  return { stan: { ...stan, podroze: [nowa, ...stan.podroze] }, utworzono: true };
}

/**
 * Zmienia dane podróży. Gdy podróż ma mniej dni niż wcześniej, punkty z usuniętych dni
 * wracają do „Do zaplanowania” na koniec listy (A6). Zwraca { stan, wrocilo: liczba takich punktów }.
 */
export function edytujPodroz(stan, id, dane) {
  const stara = podroz(stan, id);
  if (!stara) return { stan, wrocilo: 0 };
  const zmieniona = {
    ...stara,
    nazwa: dane.nazwa,
    kierunek: dane.kierunek,
    start: dane.start,
    koniec: dane.koniec,
    dniSzkicu: dane.dniSzkicu,
    opis: dane.opis
  };
  const dni = liczbaDni(zmieniona);
  const zostaja = stara.punkty.filter((pk) => pk.dzien <= dni);
  const wracaja = stara.punkty.filter((pk) => pk.dzien > dni).map((pk) => ({ ...pk, dzien: 0 }));
  zmieniona.punkty = [...zostaja, ...wracaja];
  return {
    stan: { ...stan, podroze: stan.podroze.map((p) => (p.id === id ? zmieniona : p)) },
    wrocilo: wracaja.length
  };
}

/** Usuwa podróż razem z jej punktami. Zapisane miejsca zostają (N2, A7). */
export function usunPodroz(stan, id) {
  return { ...stan, podroze: stan.podroze.filter((p) => p.id !== id) };
}

/**
 * Dodaje miejsce do „Do zaplanowania” w podróży (E3). Miejsce jest w podróży najwyżej raz (sekcja 6).
 * Zwraca { stan, dodano: false, gdy już było albo podróży nie ma }.
 */
export function dodajDoPodrozy(stan, idPodrozy, idMiejsca) {
  const p = podroz(stan, idPodrozy);
  if (!p || p.punkty.some((pk) => pk.miejsce === idMiejsca)) return { stan, dodano: false };
  const zmieniona = { ...p, punkty: [...p.punkty, { miejsce: idMiejsca, dzien: 0 }] };
  return {
    stan: { ...stan, podroze: stan.podroze.map((x) => (x.id === idPodrozy ? zmieniona : x)) },
    dodano: true
  };
}

// ---------- Plan dni (F05) ----------
// Punkt planu to { miejsce, dzien } (plan 5.2). Pozycja w dniu wynika z kolejności w tablicy `punkty`
// wśród punktów tego samego dnia, więc numeracja jest zawsze od 1 bez luk. Operacje szukają punktu
// po identyfikatorze miejsca (miejsce jest w podróży najwyżej raz), dlatego żadna nie może
// zgubić ani zdublować punktu, nawet przy szybkim podwójnym kliknięciu.

/** Dzień punktu do pokazania: 1..liczba dni albo 0 („Do zaplanowania”, także dla dnia spoza zakresu). */
export function dzienPunktu(pk, dni) {
  return pk.dzien >= 1 && pk.dzien <= dni ? pk.dzien : 0;
}

/**
 * Punkty jednego dnia (0 = „Do zaplanowania”) w kolejności planu:
 * [{ punkt, miejsce (z katalogu albo null), numer }]. Numer mają tylko miejsca z katalogu,
 * od 1 bez luk; „Miejsce niedostępne” ma numer null (plan 5.4, N3).
 */
export function planDnia(p, dzien) {
  const dni = liczbaDni(p);
  let numer = 0;
  return p.punkty
    .filter((pk) => dzienPunktu(pk, dni) === dzien)
    .map((pk) => {
      const m = miejsce(pk.miejsce) ?? null;
      return { punkt: pk, miejsce: m, numer: m && dzien > 0 ? ++numer : null };
    });
}

/** Zmienia punkty jednej podróży. `zmiana(punkty, dni)` zwraca nowe punkty albo null (bez zmian). */
function zmienPunkty(stan, idPodrozy, zmiana) {
  const p = podroz(stan, idPodrozy);
  if (!p) return { stan, zmieniono: false };
  const punkty = zmiana(p.punkty, liczbaDni(p));
  if (!punkty) return { stan, zmieniono: false };
  const zmieniona = { ...p, punkty };
  return {
    stan: { ...stan, podroze: stan.podroze.map((x) => (x.id === idPodrozy ? zmieniona : x)) },
    zmieniono: true
  };
}

/**
 * Przenosi punkt do dnia `dzien` (0 = „Do zaplanowania”) na koniec tego dnia (F05-KA3).
 * Dzień spoza 0..liczba dni albo ten sam dzień: bez zmian. Zwraca { stan, zmieniono }.
 */
export function przeniesDoDnia(stan, idPodrozy, idMiejsca, dzien) {
  return zmienPunkty(stan, idPodrozy, (punkty, dni) => {
    const pk = punkty.find((x) => x.miejsce === idMiejsca);
    if (!pk || !Number.isInteger(dzien) || dzien < 0 || dzien > dni) return null;
    if (dzienPunktu(pk, dni) === dzien) return null;
    return [...punkty.filter((x) => x !== pk), { ...pk, dzien }];
  });
}

/** „Przypisz do dnia…” z listy „Do zaplanowania” (F05-KA1): punkt trafia na koniec dnia. */
export function przypiszDoDnia(stan, idPodrozy, idMiejsca, dzien) {
  return przeniesDoDnia(stan, idPodrozy, idMiejsca, dzien);
}

/**
 * Wstawia punkt do dnia `dzien` (0 = „Do zaplanowania”) przed punktem `przed` (id miejsca) albo na koniec dnia.
 * Pozycja w dniu wynika z kolejności w tablicy punktów, więc wstawienie przed sąsiadem albo za ostatnim punktem dnia
 * daje właściwą kolejność. Bez zmian (null), gdy kolejność i dzień zostałyby takie same.
 */
function wstaw(punkty, pk, dzien, przed, dni) {
  const bez = punkty.filter((x) => x !== pk);
  const nowy = { ...pk, dzien };
  let i = przed ? bez.findIndex((x) => x.miejsce === przed && dzienPunktu(x, dni) === dzien) : -1;
  if (i < 0) {
    const ostatni = bez.reduce((k, x, j) => (dzienPunktu(x, dni) === dzien ? j : k), -1);
    i = ostatni < 0 ? bez.length : ostatni + 1;
  }
  const wynik = [...bez.slice(0, i), nowy, ...bez.slice(i)];
  const ten = wynik.every((x, j) => x.miejsce === punkty[j].miejsce) && dzienPunktu(pk, dni) === dzien;
  return ten ? null : wynik;
}

/**
 * Przeciągnięcie kafelka (F11, DEC-30): punkt trafia do dnia `dzien` (0 = „Do zaplanowania”) przed punktem `przed`
 * albo na koniec dnia, gdy `przed` jest puste. Dzień spoza 0..liczba dni, „Miejsce niedostępne” albo upuszczenie
 * w tym samym miejscu: bez zmian. Zwraca { stan, zmieniono }.
 */
export function wstawDoDnia(stan, idPodrozy, idMiejsca, dzien, przed = null) {
  return zmienPunkty(stan, idPodrozy, (punkty, dni) => {
    const pk = punkty.find((x) => x.miejsce === idMiejsca);
    if (!pk || !miejsce(idMiejsca) || !Number.isInteger(dzien) || dzien < 0 || dzien > dni || przed === idMiejsca) return null;
    return wstaw(punkty, pk, dzien, przed, dni);
  });
}

/**
 * ↑ (kierunek -1) albo ↓ (kierunek 1), F05-KA2 zmienione przez DEC-30 (F11): w dniu punkt zamienia się miejscem
 * z sąsiednim numerowanym punktem. Na brzegu dnia przechodzi do sąsiedniego dnia: ↑ z pierwszego miejsca na koniec
 * poprzedniego dnia (z dnia 1 do „Do zaplanowania”), ↓ z ostatniego na początek następnego dnia. W „Do zaplanowania”
 * ↓ wstawia punkt na początek dnia 1, a ↑ nic nie robi. Ostatni punkt ostatniego dnia w dół: bez zmian.
 * „Miejsce niedostępne” nie ma strzałek i zostaje na swoim miejscu. Zwraca { stan, zmieniono }.
 */
export function przesun(stan, idPodrozy, idMiejsca, kierunek) {
  return zmienPunkty(stan, idPodrozy, (punkty, dni) => {
    const pk = punkty.find((x) => x.miejsce === idMiejsca);
    if (!pk || (kierunek !== -1 && kierunek !== 1) || !miejsce(idMiejsca)) return null;
    const dzien = dzienPunktu(pk, dni);
    const wDniu = (d) => punkty.filter((x) => dzienPunktu(x, dni) === d && miejsce(x.miejsce));
    if (dzien === 0) return kierunek === 1 && dni >= 1 ? wstaw(punkty, pk, 1, wDniu(1)[0]?.miejsce ?? null, dni) : null;
    const lista = wDniu(dzien);
    const sasiad = lista[lista.indexOf(pk) + kierunek];
    if (sasiad) {
      const nowe = [...punkty];
      const i = punkty.indexOf(pk), j = punkty.indexOf(sasiad);
      [nowe[i], nowe[j]] = [nowe[j], nowe[i]];
      return nowe;
    }
    if (kierunek === -1) return wstaw(punkty, pk, dzien - 1, null, dni);
    if (dzien === dni) return null;
    return wstaw(punkty, pk, dzien + 1, wDniu(dzien + 1)[0]?.miejsce ?? null, dni);
  });
}

/**
 * × przy punkcie: usuwa punkt z podróży (F05-KA4). Nie dotyka Zapisanych (N2).
 * Zwraca { stan, zmieniono }.
 */
export function usunPunkt(stan, idPodrozy, idMiejsca) {
  return zmienPunkty(stan, idPodrozy, (punkty) =>
    punkty.some((x) => x.miejsce === idMiejsca) ? punkty.filter((x) => x.miejsce !== idMiejsca) : null
  );
}

/**
 * E8 „Dodaj (n)”: miejsca z katalogu trafiają na koniec „Do zaplanowania” (F05-KA5).
 * Miejsca, które już są w podróży, powtórzenia i id spoza katalogu są pomijane.
 * Zwraca { stan, dodano: liczba, zmieniono }.
 */
export function dodajPunkty(stan, idPodrozy, idMiejsc) {
  let dodano = 0;
  const wynik = zmienPunkty(stan, idPodrozy, (punkty) => {
    const juz = new Set(punkty.map((x) => x.miejsce));
    const nowe = [];
    for (const id of idMiejsc) {
      if (juz.has(id) || !miejsce(id)) continue;
      juz.add(id);
      nowe.push({ miejsce: id, dzien: 0 });
    }
    dodano = nowe.length;
    return nowe.length ? [...punkty, ...nowe] : null;
  });
  return { stan: wynik.stan, dodano, zmieniono: wynik.zmieniono };
}
