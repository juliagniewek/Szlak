// E8 Dodaj miejsca (F05): treść okna <dialog id="okno-dodawania"> z index.html.
// Lista katalogu z wyszukiwaniem, zapisane miejsca (♥) na górze, miejsca już w podróży zaznaczone
// i nieaktywne, przycisk „Dodaj (n)”. Wybór i wpisany tekst trzyma app.js; dodaje stan.js (dodajPunkty).
// F08 (DEC-25): miejsca z kierunku podróży jako osobna grupa na górze i „Wylosuj 3 miejsca”.
import { html } from "../html.js";
import { ikona } from "../ikony.js";
import { MIEJSCA, KATEGORIE } from "../dane/katalog.js";
import { czyZapisane } from "../stan.js";
import { normalizuj } from "../szukaj.js";
import { poprawnaData } from "../daty.js";

// Normalizacja tekstu jest wspólna z wyszukiwaniem E2 (F03); eksport zostaje dla zgodności.
export { normalizuj };

/**
 * Miejsca do listy E8: każde słowo frazy musi wystąpić w nazwie, mieście, kraju albo kategorii
 * (jak w prototypie). Najpierw zapisane, potem alfabetycznie.
 * Zwraca [{ miejsce, zapisane, wPodrozy }].
 */
export function miejscaDoDodania(stan, p, fraza = "") {
  const slowa = normalizuj(fraza).split(/\s+/).filter(Boolean);
  const wPodrozy = new Set(p.punkty.map((pk) => pk.miejsce));
  return MIEJSCA
    .filter((m) => {
      const tekst = normalizuj(`${m.nazwa} ${m.miasto} ${m.kraj} ${KATEGORIE[m.kategoria].etykieta}`);
      return slowa.every((s) => tekst.includes(s));
    })
    .map((m) => ({ miejsce: m, zapisane: czyZapisane(stan, m.id), wPodrozy: wPodrozy.has(m.id) }))
    .sort((a, b) => Number(b.zapisane) - Number(a.zapisane) || a.miejsce.nazwa.localeCompare(b.miejsce.nazwa, "pl"));
}

/** Najwięcej miejsc w jednym losowaniu (F08). */
export const LICZBA_LOSOWANYCH = 3;

/**
 * Kierunek podróży jako miasto lub region z katalogu (F08), np. „krakow” → „Kraków”;
 * null, gdy kierunek jest pusty albo spoza katalogu.
 */
export function kierunekZKatalogu(p) {
  const k = normalizuj(p.kierunek ?? "").trim();
  if (!k) return null;
  return MIEJSCA.find((m) => normalizuj(m.miasto) === k)?.miasto ?? null;
}

/** Czy podróż zaczyna się od października do marca (F08, pkt 4). Bez poprawnej daty początku: nie. */
export function czyJesienZima(p) {
  if (!p.start || !poprawnaData(p.start)) return false;
  const miesiac = Number(p.start.slice(5, 7));
  return miesiac >= 10 || miesiac <= 3;
}

/**
 * Losuje do 3 id miejsc z kierunku podróży, których nie ma w podróży ani w `wybrane` (F08).
 * Jesienią i zimą najpierw miejsca oznaczone „jesien-zima”, potem pozostałe.
 * `losuj` zwraca liczbę z [0, 1); testy podają własną, żeby wynik był powtarzalny.
 */
export function wylosujMiejsca(p, wybrane, losuj = Math.random) {
  const kierunek = kierunekZKatalogu(p);
  if (!kierunek) return [];
  const wPodrozy = new Set(p.punkty.map((pk) => pk.miejsce));
  const wolne = MIEJSCA.filter((m) => m.miasto === kierunek && !wPodrozy.has(m.id) && !wybrane.has(m.id));
  const sezonowe = (m) => m.oznaczenia.includes("jesien-zima");
  const [pierwsze, reszta] = czyJesienZima(p)
    ? [wolne.filter(sezonowe), wolne.filter((m) => !sezonowe(m))]
    : [wolne, []];
  return [...tasuj(pierwsze, losuj), ...tasuj(reszta, losuj)].slice(0, LICZBA_LOSOWANYCH).map((m) => m.id);
}

/** Tasowanie Fishera–Yatesa na kopii listy. */
function tasuj(lista, losuj) {
  const wynik = [...lista];
  for (let i = wynik.length - 1; i > 0; i--) {
    const j = Math.floor(losuj() * (i + 1));
    [wynik[i], wynik[j]] = [wynik[j], wynik[i]];
  }
  return wynik;
}

/** Tekst pod przyciskiem losowania, np. „Losuję z: Rzym · najpierw miejsca na jesień i zimę”. */
export function opisLosowania(p) {
  const kierunek = kierunekZKatalogu(p);
  if (!kierunek) return "";
  return `Losuję z: ${kierunek}${czyJesienZima(p) ? " · najpierw miejsca na jesień i zimę" : ""}`;
}

/**
 * Komunikat po losowaniu (F08, pkt 5). `razem`: liczba wszystkich zaznaczonych, taka jak na przycisku „Dodaj (n)”
 * (weryfikacja F08, W2: w komunikacie liczba, nie litera n).
 */
export function komunikatLosowania(p, liczba, razem = liczba) {
  if (!liczba) return `Wszystkie miejsca z kierunku ${kierunekZKatalogu(p)} są już w podróży albo zaznaczone.`;
  const slowo = liczba === 1 ? "miejsce" : "miejsca";
  return `Wylosowano ${liczba} ${slowo}. Sprawdź je i kliknij „Dodaj (${razem})”.`;
}

/**
 * Losowanie w otwartym oknie E8: czyści hasło wyszukiwania, żeby wylosowane miejsca były widoczne
 * w grupie „Z kierunku” (weryfikacja F08, W1, wariant a), i dokłada je do zaznaczonych.
 * Zwraca nowy stan okna { fraza: "", wybrane } i listę wylosowanych id; nie zmienia podróży.
 */
export function losujWOknie(p, okno, losuj = Math.random) {
  const wylosowane = wylosujMiejsca(p, okno.wybrane, losuj);
  return { okno: { ...okno, fraza: "", wybrane: new Set([...okno.wybrane, ...wylosowane]) }, wylosowane };
}

/**
 * Lista z polami wyboru. `wybrane`: Set id miejsc wybranych w tym oknie.
 * Gdy kierunek podróży jest w katalogu: grupa „Z kierunku: …” na górze i „Inne miejsca” niżej (F08).
 */
export function listaDodawania(stan, p, fraza, wybrane) {
  const lista = miejscaDoDodania(stan, p, fraza);
  if (!lista.length) return html`<p class="muted">Brak wyników.</p>`;
  const kierunek = kierunekZKatalogu(p);
  if (!kierunek) return listaPol(lista, wybrane);
  const zKierunku = lista.filter((x) => x.miejsce.miasto === kierunek);
  const inne = lista.filter((x) => x.miejsce.miasto !== kierunek);
  return html`
    ${zKierunku.length ? html`<h3 class="grupa-dodawania">Z kierunku: ${kierunek}</h3>${listaPol(zKierunku, wybrane)}` : ""}
    ${inne.length ? html`<h3 class="grupa-dodawania">Inne miejsca</h3>${listaPol(inne, wybrane)}` : ""}`;
}

function listaPol(lista, wybrane) {
  return html`
    <ul class="lista-wyboru">
      ${lista.map(({ miejsce: m, zapisane, wPodrozy }) => html`
        <li>
          <label class="${wPodrozy ? "wybor nieaktywny" : "wybor"}">
            <input type="checkbox" data-zmiana="wybierz-miejsce" data-id="${m.id}"${wPodrozy || wybrane.has(m.id) ? html` checked` : ""}${wPodrozy ? html` disabled` : ""}>
            <span>
              ${zapisane ? html`<span class="serduszko" aria-hidden="true">♥ </span><span class="sr">Zapisane: </span>` : ""}${m.nazwa}
              <span class="maly muted">· ${m.miasto}${wPodrozy ? " · już w podróży" : ""}</span>
            </span>
          </label>
        </li>`)}
    </ul>`;
}

/** Przyciski u dołu okna: „Dodaj (n)” (nieaktywny przy zerze) i „Anuluj”. */
export function przyciskiDodawania(idPodrozy, liczba) {
  return html`
    <button type="button" class="btn glowny" data-akcja="potwierdz-dodawanie" data-id="${idPodrozy}"${liczba ? "" : html` disabled`}>Dodaj (${liczba})</button>
    <button type="button" class="btn" data-akcja="zamknij-dodawanie">Anuluj</button>`;
}

/** Cała treść okna E8. */
export function widokDodawania(stan, p, fraza = "", wybrane = new Set()) {
  return html`
    <button type="button" class="przycisk-ikona zamknij" data-akcja="zamknij-dodawanie" aria-label="Zamknij">×</button>
    <div class="okno-tresc dodawanie">
      <p class="etykieta">${p.nazwa}</p>
      <h2 id="dodawanie-tytul">Dodaj miejsca</h2>
      <p class="maly muted">${kierunekZKatalogu(p) ? "Miejsca z kierunku podróży są na górze, w każdej grupie najpierw zapisane (♥)." : "Zapisane miejsca (♥) są na górze listy."} Dodane trafią do „Do zaplanowania”.</p>
      <div class="pole">
        <label for="pole-szukaj-dodawanie">Szukaj w katalogu</label>
        <input type="search" id="pole-szukaj-dodawanie" data-wpis="szukaj-dodawanie" value="${fraza}" autocomplete="off"
          placeholder="np. Rzym, kawiarnia">
      </div>
      ${kierunekZKatalogu(p) ? html`
        <div class="losowanie">
          <button type="button" class="btn" data-akcja="losuj-miejsca">${ikona("kompas", 18)}Wylosuj ${LICZBA_LOSOWANYCH} miejsca</button>
          <p class="maly muted">${opisLosowania(p)}</p>
        </div>` : ""}
      <div id="lista-dodawania">${listaDodawania(stan, p, fraza, wybrane)}</div>
      <div class="okno-akcje" id="akcje-dodawania">${przyciskiDodawania(p.id, wybrane.size)}</div>
    </div>`;
}
