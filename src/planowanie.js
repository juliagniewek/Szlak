// F07 · Planowanie automatyczne („Zaplanuj za mnie”, DEC-27): dobór brakujących miejsc z katalogu
// i rozkład „Do zaplanowania” na dni. Czyste funkcje: dostają stan i zwracają nowy, niczego nie zapisują.
import { MIEJSCA, miejsce } from "./dane/katalog.js";
import { podroz, czyZapisane, dzienPunktu } from "./stan.js";
import { liczbaDni, odmiana } from "./daty.js";
import { kierunekZKatalogu, czyJesienZima } from "./widoki/dodaj-miejsca.js";

/** Lista „Atrakcji dziennie” w E7. */
export const ATRAKCJI_OPCJE = [1, 2, 3, 4, 5, 6];
export const ATRAKCJI_DOMYSLNIE = 3;

/** Poprawna liczba atrakcji dziennie z listy; inna wartość → domyślna. */
export function liczbaAtrakcji(wartosc) {
  const n = Number(wartosc);
  return ATRAKCJI_OPCJE.includes(n) ? n : ATRAKCJI_DOMYSLNIE;
}

/**
 * Miejsca z katalogu do dobrania dla podróży (F07, pkt 3): z kierunku podróży, spoza podróży.
 * Kolejność: zapisane, potem (październik–marzec) „jesien-zima”, potem popularne, potem pozostałe;
 * w każdej grupie kolejność katalogu. Zwraca id; [] gdy kierunek jest spoza katalogu.
 */
export function kandydaciDoDoboru(stan, p) {
  const kierunek = kierunekZKatalogu(p);
  if (!kierunek) return [];
  const wPodrozy = new Set(p.punkty.map((pk) => pk.miejsce));
  const sezon = czyJesienZima(p);
  const waga = (m) => {
    if (czyZapisane(stan, m.id)) return 0;
    if (sezon && m.oznaczenia.includes("jesien-zima")) return 1;
    if (m.oznaczenia.includes("popularne")) return 2;
    return 3;
  };
  return MIEJSCA
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => m.miasto === kierunek && !wPodrozy.has(m.id))
    .sort((a, b) => waga(a.m) - waga(b.m) || a.i - b.i)
    .map(({ m }) => m.id);
}

/** Odległość do porównań (rzut równoodległościowy, wystarcza w skali miasta i regionu). */
function odleglosc([s1, d1], [s2, d2]) {
  const kx = Math.cos((((s1 + s2) / 2) * Math.PI) / 180);
  return Math.hypot((d1 - d2) * kx, s1 - s2);
}

/**
 * Łańcuch „najbliższy sąsiad” (F07, pkt 4): od pierwszego id, za każdym razem najbliższe z pozostałych;
 * przy remisie wcześniejsze na liście. Id bez współrzędnych (np. miejsce spoza katalogu) na końcu, w kolejności listy.
 */
export function lancuchNajblizszych(ids) {
  const zWsp = ids.filter((id) => Array.isArray(miejsce(id)?.wsp));
  const bezWsp = ids.filter((id) => !Array.isArray(miejsce(id)?.wsp));
  const reszta = [...zWsp];
  const wynik = [];
  let biezacy = reszta.shift();
  while (biezacy !== undefined) {
    wynik.push(biezacy);
    if (!reszta.length) break;
    let najlepszy = 0;
    for (let i = 1; i < reszta.length; i++) {
      if (odleglosc(miejsce(biezacy).wsp, miejsce(reszta[i]).wsp) < odleglosc(miejsce(biezacy).wsp, miejsce(reszta[najlepszy]).wsp)) najlepszy = i;
    }
    biezacy = reszta.splice(najlepszy, 1)[0];
  }
  return [...wynik, ...bezWsp];
}

/**
 * „Zaplanuj za mnie” (F07): dobiera brakujące miejsca i rozkłada „Do zaplanowania” na dni,
 * najwyżej `n` punktów dziennie; punkty w dniach zostają. Nowe punkty trafiają na koniec dni.
 * Zwraca { stan, zmieniono, dobrano, rozlozono, zostalo, brakKatalogu, zabraklo, pelne }.
 */
export function zaplanujZaMnie(stan, idPodrozy, n = ATRAKCJI_DOMYSLNIE) {
  const p = podroz(stan, idPodrozy);
  const pusty = { stan, zmieniono: false, dobrano: 0, rozlozono: 0, zostalo: 0, brakKatalogu: false, zabraklo: false, pelne: false };
  if (!p) return pusty;
  const dni = liczbaDni(p);
  const wDniu = Array.from({ length: dni + 1 }, () => 0);
  for (const pk of p.punkty) wDniu[dzienPunktu(pk, dni)]++;
  const wolne = Array.from({ length: dni }, (_, i) => Math.max(0, n - wDniu[i + 1]));
  const wolnych = wolne.reduce((a, b) => a + b, 0);
  const doZaplanowania = p.punkty.filter((pk) => dzienPunktu(pk, dni) === 0).map((pk) => pk.miejsce);

  const brakKatalogu = !kierunekZKatalogu(p);
  const potrzeba = Math.max(0, wolnych - doZaplanowania.length);
  const kandydaci = kandydaciDoDoboru(stan, p);
  const dobrane = kandydaci.slice(0, potrzeba);
  const zabraklo = !brakKatalogu && dobrane.length < potrzeba;

  const wszystkie = [...doZaplanowania, ...dobrane];
  if (!wszystkie.length || wolnych === 0) {
    return { ...pusty, brakKatalogu, pelne: wolnych === 0, zostalo: doZaplanowania.length };
  }
  const lancuch = lancuchNajblizszych(wszystkie);
  const przydzial = new Map();
  let rozlozono = 0;
  for (let d = 1; d <= dni; d++) {
    for (let k = 0; k < wolne[d - 1] && lancuch.length; k++) {
      przydzial.set(lancuch.shift(), d);
      rozlozono++;
    }
  }
  // Punkty w dniach bez zmian i w tej samej kolejności; potem rozłożone w kolejności łańcucha, potem reszta.
  const wDniach = p.punkty.filter((pk) => dzienPunktu(pk, dni) > 0);
  const stare = new Map(p.punkty.map((pk) => [pk.miejsce, pk]));
  const kolejnosc = [...przydzial.keys(), ...lancuch];
  const nowe = kolejnosc.map((id) => ({ ...(stare.get(id) ?? { miejsce: id }), dzien: przydzial.get(id) ?? 0 }));
  const zmieniona = { ...p, punkty: [...wDniach, ...nowe] };
  return {
    stan: { ...stan, podroze: stan.podroze.map((x) => (x.id === idPodrozy ? zmieniona : x)) },
    zmieniono: true,
    dobrano: dobrane.length,
    rozlozono,
    zostalo: lancuch.length,
    brakKatalogu,
    zabraklo,
    pelne: false
  };
}

const miejscTekst = (n) => `${n} ${odmiana(n, "miejsce", "miejsca", "miejsc")}`;

/** Komunikat po „Zaplanuj za mnie” (F07, pkt 5 i 7). */
export function komunikatPlanowania(p, wynik, n) {
  const kierunek = p.kierunek?.trim() || "tej podróży";
  if (!wynik.zmieniono) {
    if (wynik.pelne) return `Dni są już pełne (najwyżej ${n} dziennie). Zwiększ liczbę atrakcji dziennie.`;
    return wynik.brakKatalogu
      ? `Nie ma czego rozkładać, a w katalogu nie ma miejsc dla kierunku „${kierunek}”.`
      : `Nie ma czego rozkładać: lista „Do zaplanowania” jest pusta, a w katalogu nie ma więcej miejsc dla „${kierunek}”.`;
  }
  const czesci = [];
  if (wynik.brakKatalogu) czesci.push(`W katalogu nie ma miejsc dla kierunku „${kierunek}”, więc rozłożono tylko Twoje miejsca.`);
  else if (wynik.dobrano) czesci.push(`Dobrano z katalogu ${miejscTekst(wynik.dobrano)}.`);
  if (wynik.zabraklo) czesci.push(`W katalogu zabrakło kolejnych miejsc dla „${kierunek}”.`);
  czesci.push(`Rozłożono na dni ${miejscTekst(wynik.rozlozono)}: najwyżej ${n} dziennie, a miejsca leżące blisko siebie trafiły do tego samego dnia.`);
  if (wynik.zostalo) czesci.push(`Nie zmieściło się ${miejscTekst(wynik.zostalo)}. Zwiększ liczbę atrakcji dziennie.`);
  czesci.push("Każdy punkt możesz przesunąć, przenieść albo usunąć.");
  return czesci.join(" ");
}
