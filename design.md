# design.md: szlak.

Aplikacja webowa do odkrywania miejsc i planowania podróży, używana głównie w przeglądarce na komputerze.
Charakter: nowoczesna aplikacja podróżnicza w stylu mobilnych aplikacji turystycznych: leśna zieleń, białe karty z dużymi, mocno zaokrąglonymi zdjęciami, grube bezszeryfowe nagłówki, jasnozielone menu z ikonami w kolorowych kółkach i wyraźna nawigacja (DEC-23).

## Zasady

1. **Zdjęcia sprzedają miejsce, ale nie przeszkadzają w planowaniu.** Duże zdjęcia są w Odkrywaj i w szczegółach miejsca. W planie i na mapie są tylko małe miniatury.
2. **Zawsze widać, gdzie jestem.** Aktywna sekcja w menu jest wyraźnie wyróżniona kolorem, tłem i ikoną (uwaga z peer testu).
3. **Każda sekcja i kategoria ma własną ikonę.** Ikona i podpis zawsze występują razem, nigdy sama ikona.
4. **Jedna główna akcja na ekranie.** Ma ciemny, wypełniony przycisk, a pozostałe akcje mają obrys.

## Kolory

Paleta „Las” (DEC-23, 01.12.2026). Nazwy tokenów zostały po pierwszej palecie (szałwia, brąz, piasek) i opisują rolę z tabeli, nie barwę: `--brown` jest dziś prawie czarną zielenią. Zmiana nazw jest w docs/plan.md, sekcja „Później”.

| Token | Wartość | Użycie |
|---|---|---|
| `--cream` | `#EEF2EA` | tło strony (jasna szarozieleń); tekst na przycisku głównym |
| `--paper` | `#FFFFFF` | karty, okna, pola formularzy, plakietki na zdjęciach |
| `--sand` | `#DCE5D6` | obramowania, tło wskazanych elementów |
| `--taupe` | `#9FB39B` | obrys przycisków i pól, elementy pomocnicze |
| `--sage` | `#3A8A4A` | akcent (zieleń): ikony, paski, kreska pod zakładką, zaznaczenie, fokus (nie do małego tekstu) |
| `--sage-dark` | `#2A5E37` | mały tekst w kolorze akcentu: etykiety kategorii, liczniki, mały tekst w kolorze sekcji Odkrywaj (kontrast co najmniej 4,5:1 na tle i na białym, DEC-18) |
| `--brown` | `#14261A` | tekst główny, przycisk główny (prawie czarna zieleń) |
| `--muted` | `#55645A` | tekst pomocniczy (kontrast co najmniej 4,5:1 na tle) |
| `--danger` | `#B3261E` | usuwanie |
| `--menu-tlo` | `#DCE8D6` | tło menu (jasna zieleń) |
| `--menu-aktywne` | `#FFFFFF` | tło aktywnej pozycji menu |
| `--menu-wskazane` | `#E8F0E4` | tło pozycji menu pod kursorem |
| `--menu-tekst` | `#14261A` | podpisy w menu |

**Kolory sekcji**: każda sekcja ma własny akcent, użyty w menu (kółko ikony i pasek aktywnej pozycji).
- Odkrywaj: zieleń `#3A8A4A` (mały tekst w tym kolorze: `--sage-dark` `#2A5E37`, DEC-18)
- Szukaj: morski `#1F6F8B`
- Zapisane: koral `#C8414B`
- Podróże: ochra `#A86A12`

**Kolory dni na mapie i w planie**, w kolejności dni: `#2F6B3F`, `#1F6F8B`, `#C8414B`, `#A86A12`, `#6B4FA0`, `#14261A`, `#A2557A`.

## Typografia

- **Nagłówki:** krój bezszeryfowy jak tekst (system-ui, Segoe UI lub Roboto), grubość 800, odstęp liter −0,02 em (DEC-23). Bez czcionek z internetu (jedyne żądania sieciowe to zdjęcia).
  - H1: 32–48 px
  - H2: 22 px
  - H3: 17 px
- **Tekst:** krój bezszeryfowy (system-ui, Segoe UI lub Roboto), 16 px, interlinia 1,5.
- **Etykiety kategorii:** 12 px, wersaliki, odstęp liter 0,1 em, kolor ciemnej zieleni (`--sage-dark`).

## Układ

- **Komputer** (główny cel, od 900 px):
  - menu poziome u góry, przyklejone przy przewijaniu: logo, 4 sekcje z ikonami w kółkach i podpisami, przycisk „Nowa podróż” z obrysem (DEC-24),
  - treść o maksymalnej szerokości 1180 px,
  - plan podróży w dwóch kolumnach: plan po lewej, mapa po prawej, przyklejona przy przewijaniu.
- **Telefon:**
  - menu dolne z 4 ikonami i podpisami,
  - plan i mapa przełączane zakładkami,
  - margines boczny 16 px, bez poziomego przewijania.
- **Siatka kart:** automatyczne kolumny, minimum 200 px na kartę, odstęp 16 px.
- **Odkrywaj (E1, DEC-24)**, od góry:
  - duże zdjęcie na całą szerokość treści, zaokrąglone 28 px, przyciemnione; na nim nagłówek H1 wersalikami (do 64 px), wstęp i dwa przyciski: „Szukaj miejsc” (biały) i „Moje podróże” (biały obrys),
  - wstęp z liczbami z katalogu (miejsca, kierunki, kategorie) po lewej i 3 kafelki z ikonami po prawej (na telefonie jeden pod drugim),
  - kategorie (zakładki z kreską),
  - panel „Wyróżnione kierunki” w kolorze `--sand`, zaokrąglony 28 px: wysokie karty kierunków (220 × 300 px) w rzędzie przewijanym w bok, strzałki ‹ › w nagłówku panelu,
  - sekcje miejsc i „Źródła zdjęć” jak dotąd.

## Komponenty

- **Karty i okna** są białe (`--paper`) i odcinają się od zielonkawego tła; zaokrąglenie 20 px.
- **Karta miejsca** (DEC-23):
  - biała karta z odstępem 8 px, w niej zdjęcie 4:5 (na ekranie węższym niż 500 px 4:3) zaokrąglone na 14 px,
  - serce do zapisu w prawym górnym rogu zdjęcia,
  - na dole zdjęcia biała plakietka z cieniem: kategoria, nazwa i lokalizacja,
  - zaokrąglenie 20 px, cienka ramka w kolorze `--sand` i delikatny cień,
  - po najechaniu karta lekko się unosi i dostaje mocniejszy cień.
- **Karta kierunku:** wysokie zdjęcie z ciemnym gradientem na dole, a na nim kraj, nazwa miasta (gruba, bezszeryfowa) i krótki opis.
- **Kafelek „jak to działa”:** tło `--menu-tlo`, ikona w kółku w kolorze sekcji, tytuł i jedno zdanie.
- **Przyciski:** zaokrąglone w pigułkę.
  - Główny: prawie czarny (`--brown`) z jasnym tekstem.
  - Drugorzędny: biały z obrysem.
  - Usuwanie: czerwony tekst i obrys.
- **Menu:** jasnozielone tło `--menu-tlo` na komputerze (boczne) i na telefonie (dolne). Ikona sekcji jest biała, w pełnym kółku 32 px w kolorze sekcji; obok podpis 16 px (DEC-19) w kolorze `--menu-tekst`. Aktywna pozycja ma białe tło, pogrubiony podpis i pasek w kolorze sekcji. Fokus w menu ma ciemny obrys (`--brown`), jak w całej aplikacji obrys musi mieć co najmniej 3:1 z tłem.
- **Chipy (podpowiedzi, filtry, zakładki „Plan dni / Mapa”):** zaokrąglone. Aktywny chip jest wypełniony kolorem `--brown`.
- **Zakładki kategorii na Odkrywaj** (DEC-23): ikona i napis bez tła, cienka linia pod całym rzędem; pod wskazaną zakładką gruba zielona kreska (`--sage`). Obszar kliknięcia 44 px.
- **Punkt planu:**
  - kolorowe kółko z numerem w kolorze dnia (biały, pogrubiony numer 19,2 px, DEC-21); punkt w „Do zaplanowania” ma puste kółko z przerywanym obrysem,
  - nazwa i kategoria,
  - przyciski ↑, ↓ i × oraz lista „Przenieś do…”.
- **Pinezka na mapie:** kółko w kolorze dnia z numerem. Aktywna pinezka jest większa, ma obwódkę i podpis z nazwą.
- **Komunikat (toast):** ciemna pigułka u dołu ekranu, znika po 3,5 s.
- **Przyciski-ikony (↑, ↓, ×, serce):** wyglądają jak w prototypie (34–38 px), ale obszar kliknięcia ma co najmniej 44×44 px — niewidoczne powiększenie wokół ikony.
- **Stopka:** mały tekst w kolorze pomocniczym na dole treści każdej sekcji: informacja, że dane zostają tylko w tej przeglądarce, i odnośnik „O danych”.

## Ikony

Proste ikony liniowe o jednolitej grubości kreski, jeden zestaw w całej aplikacji.
- **Sekcje:** Odkrywaj (kompas), Szukaj (lupa), Zapisane (serce), Podróże (walizka lub samolot).
- **Kategorie:** kultura (kolumna), miasta (budynki), natura (drzewo), punkty widokowe (góra), plaże (parasol), jedzenie (sztućce), kawiarnie (filiżanka), aktywności (flaga).

## Zdjęcia

- Prawdziwe zdjęcia miejsc w ciepłej, naturalnej kolorystyce, bez mocnych filtrów.
- Każde zdjęcie ma tekst alternatywny z nazwą miejsca.
- Gdy zdjęcia brakuje, karta pokazuje gradient w kolorze kategorii z jej ikoną.
- W szczegółach miejsca pod zdjęciem jest mały podpis „Zdjęcie: [autor], [licencja]” z odnośnikiem do strony pliku na Commons. Pełna lista źródeł jest pod odnośnikiem „Źródła zdjęć” na dole ekranu Odkrywaj.

## Dostępność

- Kontrast tekstu co najmniej 4,5:1. Mały tekst w kolorze akcentu ma odcień `--sage-dark`, bo `--sage` ma na kremowym tle tylko 3,57:1 (DEC-18).
- Wyjątek (DEC-21): duży tekst, czyli co najmniej 18,66 px pogrubiony albo 24 px, ma kontrast co najmniej 3:1 (WCAG AA). Dotyczy białego numeru na kolorze dnia w planie i na pinezkach mapy: numer ma 19,2 px i pogrubienie, a biały na kolorach dni ma od 3,6:1.
- Każdy element klikalny ma obszar kliknięcia co najmniej 44×44 px. Wyjątek: odnośniki w zdaniu lub na liście (DEC-20).
- Tekst ma co najmniej 16 px. Wyjątek (DEC-20): etykiety 12 px i mały tekst pomocniczy 12,8–14 px (lokalizacja, podpisy zdjęć, stopka, źródła zdjęć, karty kierunków), zawsze z kontrastem co najmniej 4,5:1.
- Widoczny fokus: obrys 2 px w kolorze akcentu (`--sage`).
- Wszystkie akcje działają z klawiatury, także pinezki na mapie.
- Każde pole formularza ma etykietę.
