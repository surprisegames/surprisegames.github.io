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
