# Wobbly Waiter: raport „bez powtórek”, 23.12.2026

## Co się zmieniło
- Każdy lokal ma 12 rzeczy (było 3–7), każda z własnym rysunkiem i ruchem na tacy.
- Zamówienie (lokal + gość + zestaw rzeczy) pojawia się tylko raz. Gra pamięta to w `sg-waiter-v1`, także po zamknięciu, offline i po „Reset progress”.
- Wyzwania pokazuje telefon: 15 miejsc × 12 sposobów × 12 dodatków = 2160, każde raz. Tekst widać też w czasie niesienia.
- Gdy lokal się skończy: „You've served every order here!” z wyborem innego lokalu albo „Real guests”. Gdy skończą się wyzwania, gra idzie dalej bez nich.
- W trybie „Real guests” zamówienia wybierają ludzie, więc gra ich nie pilnuje.
- Wydruk: strony 12–13 to „Invent your own challenge” i „Map of my café”. Film w grze nagrany od nowa.
- Telefon w poziomie: pasek z nagrodą jest teraz między logo a Menu, a przy niskim ekranie główny przycisk stoi obok tekstu. Odstępy między przyciskami min. 8 px.
- Naprawione: taca mogła się zaciąć przy graniu palcem; po aktualizacji gra offline mogła otworzyć stary kod (`sw.js`, wspólny dla wszystkich gier).

## Testy
- `node waiter/tests/no-repeats.js`: 60 zmian × 6 lokali × 6 rodzin = 10 800 zamówień i 10 800 wyzwań, 0 powtórek. Do wyczerpania: 72 zmiany w każdym lokalu (432 łącznie), dla 1 i 2 kelnerów.
- `node waiter/tests/sim.js`: 36 000 zmian, 0 błędów; każda z rzeczy sprawdzona osobno w modelu chodu (szacunek, nie pomiar).
- `node waiter/tests/e2e.js`: 12 rozmiarów ekranu ze strażnikiem układu (`guard.js`), 0 błędów. Osobno 72 zmiany w jednym lokalu w przeglądarce do ekranu końca, 0 powtórek; zmiana zapisana w starej wersji gra dalej.
- W niskim poziomie część ekranów przewija się palcem, główny przycisk zawsze widać. Lista 12 rzeczy w „Real guests” przewija się na 320×568, 844×390 i 1180×820.
- `node waiter/tests/offline.js`: strona i kopia offline działają bez sieci.
- Nie sprawdzone: prawdziwe telefony (tabelka niżej nadal czeka).

---

# Wobbly Waiter: raport, 15.12.2026

Link: surprisegames.github.io/waiter/ (po wypchnięciu na main; teraz kod jest na gałęzi roboczej)

## Co działa
- 6 lokali z prototypu: każdy z własną fizyką (chlupanie, topniejące lody co 22 s, zsuwająca się pizza, świeczki gasnące na 3 s, chomik budzący się przy szarpnięciu, toczące się jajka i jabłka, które wracają po 1,2 s).
- Zmiana to 5 zamówień z 1, 1, 2, 2 i 3 rzeczami. Każdy gość jest raz na zmianę. Znak przy stoliku: po 1. pomyłce podpowiedź, po 2. dobry znak świeci. Gwiazdki: 3/2/1, zawsze co najmniej 1.
- Nagroda wpisana przez rodzica (do 40 znaków) jest widoczna na każdym ekranie zamówienia i na końcu zmiany. Na końcu jest konfetti (wyłączone przy reduced motion).
- Dodane:
  - karta pieczątek (6 lokali × 5) i licznik do dyplomu (10 zmian);
  - tryb „Real guests” (stolik 1–14 i rzeczy z menu, przycisk „Delivered!”);
  - ekran „Draw a challenge card!” (można go wyłączyć);
  - 2 kelnerów na zmianę;
  - 3 karty „How to play” i film;
  - ustawienia dla rodzica: Gentle/Normal/Tricky, dźwięki, wibracje, karty wyzwań, reset z potwierdzeniem w grze;
  - 3 dźwięki robione w przeglądarce (chlupnięcie, dzwonek, oklaski), bez plików.
- Czujniki:
  - na iPhonie pytanie o ruch pojawia się dopiero po „Open the café”, z krótkim wyjaśnieniem;
  - osie są obracane według orientacji ekranu (4 kierunki);
  - znak osi rozpoznaje się sam z pierwszego pół sekundy trzymania płasko (iPhone i Android podają go odwrotnie);
  - gdy brak czujnika albo odmowa: tryb palcem z informacją, gra nigdy nie blokuje;
  - Wake Lock jest ponawiany po powrocie do gry, a przy pierwszym niesieniu jest podpowiedź o Auto-Lock i komunikat „Hold the phone with two hands. Walk, don't run.”
- Ekran „Motion check” (Menu › Grown-ups: settings): na żywo pokazuje przechylenie, pchnięcie i licznik wpadek. Służy do testów na telefonie.
- Zapis jest w `sg-waiter-v1`. Po zamknięciu w połowie zmiany pojawia się „Continue shift”.

## Testy (tu, w przeglądarce)
- `node waiter/tests/sim.js`:
  - 240 000 zmian bez błędów (zamówienia, poziomy, unikalni goście, znaki, gwiazdki, 2 kelnerów po równo);
  - osie: przechylenie w prawo przesuwa napój w prawo we wszystkich 4 orientacjach, przy obu konwencjach znaku.
- Model chodu (szacunek, nie pomiar), Normal, 2–3 rzeczy, 12–22 s do stolika:

  | Lokal | ostrożny | zwykły | szybki | bieg |
  |---|---|---|---|---|
  | Teddy Tea Room | 0 | 0,1 | 3,7 | 6,6 |
  | Scoop Shop | 0 | 0,1 | 4,4 | 6,9 |
  | Pizza Pronto | 0 | 0,0 | 2,6 | 6,5 |
  | Cake Tower | 0 | 0,2 | 4,4 | 7,1 |
  | Goldfish Express | 0 | 0,1 | 3,9 | 15,5 |
  | Farm Breakfast | 0 | 0,1 | 2,8 | 6,2 |

  Liczby to średnia wpadek na dostawę. Przy ostrożnym chodzie 100% dostaw ma 0 wpadek; przy zwykłym 92–100% ma 0–1.
- `node waiter/tests/e2e.js` (Playwright):
  - 11 rozmiarów: 390×844, 844×390, 820×1180, 1180×820, 1024×768, 320×568, 360×740, 430×932, 768×1024, 1280×800 i 667×300;
  - na każdym: pełna zmiana zabawkowa i pełna zmiana „Real guests” dla 2 kelnerów, zamknięcie i ponowne otwarcie w połowie, ustawienia, pieczątki, reset;
  - wynik: 0 błędów JS, brak poziomego przewijania, tekst min. 16 px, przyciski min. 44 px i niczym niezasłonięte, nagroda 40 znaków;
  - w 6 wymaganych rozmiarach każdy ekran mieści się bez przewijania; przewija się tylko przy 667×300 (dolny przycisk zawsze widoczny);
  - dodatkowo: każdy z 6 lokali i każda rzecz z menu niesiona z wpadkami.
- `node waiter/tests/offline.js`: strona działa bez sieci po pierwszej wizycie. Kopia offline działa z dysku przy zablokowanej sieci: fonty są w środku, nie ma ani jednego zapytania do sieci, jest informacja o trybie myszką.
- Teksty: brak „scary”, starej nazwy i nazwiska, brak symbolu waluty. Nazwa „Wobbly Waiter” jest wszędzie taka sama.

## Pliki dla kupującego (osobno, bez zip)
1. 1-START-HERE-Wobbly-Waiter.pdf (Twój plik, bez zmian)
2. 2-Wobbly-Waiter-Printables-A4.pdf (17 stron)
3. 3-Wobbly-Waiter-Printables-US-Letter.pdf (17 stron; marginesy min. 11 mm, stopka 6 mm od krawędzi, czarno-białe kontury)
4. 4-Wobbly-Waiter-Offline-copy.html (216 KB, cała gra w jednym pliku)
5. 5-Watch-How-To-Play.mp4 (94 s, 720×1280, napisy, bez dźwięku; ten sam film jest w grze i działa offline po pierwszej wizycie)

Zmiana w wydrukach względem prototypu: puste tabliczki mają teraz numery 13 i 14 i podpowiedź „On the phone, choose Real guests and table 13/14”.

## Czego NIE sprawdziłem: prawdziwe telefony
Nie mam tu iPhone'a ani Androida, więc nie mam wyników 6 lokali × 3 rodzaje chodu. Progi są ustawione na modelu chodu. Proszę o test (ok. 20 min), wynik wpisz w tabelkę i odeślij:

1. Otwórz link na iPhonie (Safari) i na Androidzie (Chrome). Menu › Grown-ups: settings › Motion check › „Start sensor” (na iPhonie: Allow).
2. Połóż telefon płasko i przechyl prawą krawędź w dół: herbata ma iść w prawo. Sprawdź w pionie i w poziomie (obie strony).
3. W każdym lokalu przejdź ok. 10 kroków do stolika: ostrożnie, zwykle, szybko. Wpisz liczbę wpadek.

| Lokal | iPhone ostrożny | zwykły | szybki | Android ostrożny | zwykły | szybki |
|---|---|---|---|---|---|---|
| Teddy Tea Room | | | | | | |
| Scoop Shop | | | | | | |
| Pizza Pronto | | | | | | |
| Cake Tower | | | | | | |
| Goldfish Express | | | | | | |
| Farm Breakfast | | | | | | |

Cel: ostrożny = 0, zwykły = 0–1, szybki = dużo. Jeśli wyjdzie inaczej, poprawię jedną liczbę na lokal (plik ww-engine.js, sekcja P).

Zrzuty: `waiter/tests/screens-sheet.png` (4 układy, 14 ekranów).
