# The Night Train (nighttrain-test): raport testów, 15.12.2026

- Symulacja silnika (`node tests/sim.js`): 97 500 podróży, 0 błędów. Cele od 0,5 do 1 000 000, Express/Classic/Grand Tour, pomijane dni, Half Fare, cofanie wpłat, 40 000 zmian celu (w tym „arrive now”). Suma zawsze = cel, kwoty tylko całe albo połówki, brak pustych stacji, każdy rozdział dokładnie raz i po kolei, typowanie zawsze na stacji z wyborem.
- Playwright (`node tests/e2e.js`): pełne przejście od startu do złotego biletu w 9 rozmiarach (320, 360, 390, 430, 768, 1280, 844×390, 667×300, 1024×768), wszystkie 4 układy. 0 błędów JS, brak przewijania w poziomie, przyciski min. 44 px i nic ich nie zasłania, tekst min. 16 px, przewijanie palcem (prolog, rozdział, dziennik, zasady), zamknięcie i ponowne otwarcie w połowie i na końcu bez utraty postępów.
- Offline (`node tests/offline.js`): gra ładuje się i działa bez sieci.
- Teksty: brak „scary”, starej nazwy i nazwiska.
- Grand Tour (60 stacji): pierwsza część każdego rozdziału dzieje się „w drodze”: 30 osobnych scen krajobrazu przed każdym miastem (np. wiatraki przed Amsterdamem, opactwo nad Dunajem przed Wiedniem, most przez lagunę przed Wenecją), druga część w samym mieście. Test sprawdza 30 scen w drodze w każdej podróży Grand Tour (telefon pion, tablet poziom, 1280).
- Zrzuty: `screens-sheet.png` (4 układy, każdy ekran, miasta), `cities-30.png` (wszystkie 30 sylwetek miast), `ways-30.png` (30 scen w drodze).

## Wersja 2 (po uwagach Matta)

- Start i prolog bez przewijania w każdym rozmiarze (test sprawdza „ekran wymaga przewijania”).
- Prolog: 3 krótkie strony z kropkami (koperta z liścikiem, pasażerowie z twarzami, Margit i misja), Dalej/Wstecz albo przesunięcie palcem.
- W oknie pociągu na starcie widać Paryż; w prologu dworzec Gare de l'Est.
- Liściki pisane ręcznie (fioletowy atrament, pismo odręczne) w 10 rozdziałach.
- Listy dzielone na strony w całych zdaniach, bez przewijania: „Turn the page ›”, „‹ Back a page”, licznik stron, przesunięcie palcem.
- Koniec: najpierw list z prawdą, potem złoty bilet.
- Testy: symulacja 97 500 podróży, 0 błędów; Playwright w 11 rozmiarach (320, 390×664, 375×667, 360, 390, 430, 844×390, 667×300, 768, 1024×768, 1280), 0 błędów; offline OK.

## Wersja 3 (historia najpierw, rysunki, akcja palcem)

- Kolejność dnia (wybór A): po prologu od razu rozdział w Paryżu. Dzień: przyjazd → rozdział → akcja → wybór → dziennik → bilet do następnego miasta z zapowiedzią. Ostatnia opłata otwiera koniec gry.
- 30 rozdziałów napisanych od nowa: dłuższe listy (6–9 zdań), całe zdania, ręczne liściki fioletowym atramentem.
- 60 ilustracji piórkiem przy lampie (styl A): obrazek przed akcją i po niej (np. kartka z kieszeni, pusty przedział 7, mapa na serwetce, pozytywka, klucze).
- W każdym rozdziale jedna akcja: stuknij obrazek albo przycisk (np. zapukaj 3 razy, wyjmij kartkę, nakręć pozytywkę).
- Stare zapisy z wersji 1–2 działają dalej (bez utraty postępów).
- Testy: symulacja 103 500 podróży (też ze starymi zapisami), 0 błędów; Playwright w 12 rozmiarach, w tym 667×225 (telefon poziomo z paskami); nowy strażnik nachodzenia (napisy, przyciski, powiadomienia), odstęp przycisków min. 8 px, górny pasek ≤ 1/3 ekranu; offline OK.
- Zrzuty: `screens-sheet.png` (ekrany v3), `pictures-60.png` (wszystkie ilustracje).

## Wersja 4 (odpowiedź na każdy wybór)

- Po kliknięciu wyboru pojawia się krótka scena z odpowiedzią (60 odpowiedzi, po jednej na każdą opcję), z rysunkiem rozdziału. Potem „Into the journal”.
- Odpowiedzi nie zdradzają sprawcy: każdy podejrzany dalej może być autorem liścików.
- W dzienniku („Read chapter again”) widać też Twój wybór i odpowiedź.
- Stare zapisy działają dalej.
- Testy: symulacja 103 500 podróży, 0 błędów; Playwright w 12 rozmiarach, 0 błędów, odpowiedź sprawdzona w każdym; offline OK. Arkusz `screens-sheet.png` odświeżony (z ekranem „Odpowiedź”).

## Wersja do sprzedaży i pliki dla kupującego

- Folder `nighttrain/`: ta sama gra bez testów (link: surprisegames.github.io/nighttrain/). Klucz zapisu bez zmian (`sg-nighttrain`).
- Pliki (osobno, bez zip):
  1. 1-START-HERE-The-Night-Train.pdf (2 strony: link, QR, 3 kroki, pliki, zasady, co gdy coś nie działa). QR odczytany testowo: prowadzi do surprisegames.github.io/nighttrain/.
  2. 2-The-Night-Train-Printables-A4.pdf (9 stron, styl A: bilety vintage).
  3. 3-The-Night-Train-Printables-US-Letter.pdf (9 stron).
  4. 4-The-Night-Train-Offline-copy.html (827 KB, cała gra w jednym pliku).
- Wydruki: jak korzystać, trasa 30 miast, dziennik opłat (60 biletów), podejrzani, notes detektywa (2 strony), etykiety na słoik, złoty bilet. Czarno-białe, druk 100%.
- Skrypty: `tests/build-offline.js` (kopia offline), `tests/make-pdfs.js` (PDF-y + podgląd stron, sprawdza, czy nic nie wychodzi poza stronę i czy fonty się ładują), `tests/offline-copy.js` (kopia z dysku przy zablokowanej sieci: od startu do złotego biletu, zamknięcie i ponowne otwarcie, 0 zapytań do sieci).

## Unikalność w najdłuższym planie (Grand Tour, 60 stacji)

Policzone skryptem dla planu 60 stacji:
- 60 stacji, żadna nie ma tej samej treści: 30 pierwszych połówek rozdziałów „w drodze” (30 różnych krajobrazów) i 30 drugich połówek w mieście.
- 30 rozdziałów, 30 akcji, 60 opcji wyboru, 60 odpowiedzi, 30 wskazówek, 60 ilustracji: 0 powtórzeń tekstu.
- Akcje w tej samej formie były 2 razy, teraz już się różnią:
  - bilet: Paryż „podaj bilet” (1 stuknięcie) i Kraków „niech skasuje dwa razy” (2 stuknięcia: dla Ciebie i dla pustego miejsca);
  - zdjęcie: Warszawa „spójrz na zdjęcie” (1 stuknięcie) i Florencja „policz twarze” (4 stuknięcia).
- Ten sam przedmiot wraca najwyżej 2 razy i za każdym razem z inną czynnością: mapa (rozwiń / dorysuj brakującą linię), pozytywka (podnieś wieko / nakręć), klucz (nakręć pozytywkę / przekręć drugi klucz).
- Typowanie autora wraca 2 razy (rozdziały 10 i 20); za drugim razem możesz zmienić zdanie, a gra pokazuje, w którą stronę prowadzą Twoje wybory.
- Do decyzji: w Grand Tour 30 stacji „w drodze” to czytanie pierwszej połowy rozdziału bez akcji i bez wyboru („Keep this page for tomorrow”). Treść i obrazek są za każdym razem inne, ale forma tych 30 dni jest ta sama.

## Karta podejrzanego (prawdziwe wskazówki)

- W dzienniku dotknięcie podejrzanego otwiera jego kartę: rysunek, opis i lista „co wskazuje na niego”. Przy każdej pozycji jest miasto, Twój wybór i jedno zdanie z prawdziwą wskazówką z tej sceny (np. „Berlin: konduktor sam przyniósł herbatę, choć wagon był zamknięty”).
- Typowania z rozdziałów 10 i 20 są oznaczone jako „Your guess”, nie jako wskazówki.
- Napisane 56 wskazówek; skrypt sprawdza, że każda nazywa swojego podejrzanego.
- Poprawione odpowiedzi bez związku z podejrzanym: Nicea („Check your pocket”: kółko z kasownika i gwizdek konduktora) oraz oba wybory w Lizbonie (ostatnie kasowanie biletu; takt walca z okna wagonu 4).
- Odstęp między przyciskami podejrzanych: 10 px.

## Jedna stacja dziennie (decyzja Matta)

- Po przeczytaniu dzisiejszego rozdziału kolejna stacja otwiera się następnego dnia (data w telefonie). W tym samym dniu można jeszcze kupić bilet, czyli odłożyć opłatę.
- Ekran nocy: „The train rides through the night. Next: <miasto>, tomorrow”, plus „One station a day. Skip a day? The train waits, no penalty.” Działają przyciski: dziennik („Read your journal”), Menu i „Undo” ostatniej opłaty. Nic nie blokuje gry.
- Gdy gra zostaje otwarta po północy, następna stacja otwiera się po powrocie do aplikacji.
- Zasada dopisana w „How to play” i w 1-START-HERE.
- Testy: przejście gry przewija datę o dzień na każdym ekranie nocy i sprawdza, że noc pojawia się przed każdą stacją.
