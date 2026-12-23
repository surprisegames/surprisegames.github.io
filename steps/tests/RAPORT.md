# Secret Steps: Pirate Crew. Raport z budowy, 23.12.2026

Link po publikacji: surprisegames.github.io/steps/ (teraz kod jest na gałęzi roboczej)

## Co jest gotowe
- Cała gra z prototypu: wprowadzenie z 4 kartami, nagroda, gracze (stopy i „Under 8”), kapitan, trasa, zdjęcie, typy 3/2/1, wskazówki, szukanie z pomocą, skrzynia, finał. Na każdym ekranie „Captain's turn” / „Crew's turn”, jedno zdanie co robić i przycisk „?”.
- Rozkaz kapitana i 60 powitań (z 14 dopiskami). Pamięć kryjówek ze wszystkich gier na telefonie.
- Menu: dublony, jak grać, film, sprawdzenie licznika kroków, dźwięki, pauza, koniec gry.
- Zapis w `sg-steps-v1`. Po odświeżeniu gra wraca w to samo miejsce, także w trakcie trasy.

## Zmiany względem prototypu
- Cyfry są z fontu EB Garamond, bo w IM Fell „1” wygląda jak litera „I”.
- „Who is playing?” jest podzielone na dwa ekrany (nagroda, potem gracze).
- Mata START ma strzałkę: kapitan ustawia ją w stronę pierwszych kroków. Bez tego załoga nie wiedziałaby, w którą stronę ruszyć.
- Przycisk „undo” cofa ostatni skręt.
- Skręty liczy żyroskop, nie kompas (metal i głośniki w domu psują kompas). Kompas jest tylko zapasem.
- Typ za 1 jest tylko przed ostatnią wskazówką; wcześniej za 2 (przy 4–5 wskazówkach: 3, 2, 2, 1 albo 3, 2, 2, 2, 1).
- Gdy pojedyncze rozkazy się skończą (840, dla dzieci 588), gra łączy dwa „jak iść” w jeden nowy rozkaz.

## Brak powtórzeń (60 gier × 12 rund = 720 rund)
| Rodzina | Rozkazy użyte | Powtórzone rozkazy | Powtórzone powitania |
|---|---|---|---|
| 40% małych kapitanów | 720 | 0 | 0 |
| tylko mali kapitanowie | 720 (132 łączone) | 0 | 0 |
| 40% małych, co 3. rozkaz wymieniany | 1036 (196 łączonych) | 0 | 0 |
| tylko mali, co 3. wymieniany | 1036 (448 łączonych) | 0 | 0 |

## Testy
- `sim.js`: 100 000 gier (600 425 rund), 0 błędów w punktach i kolejkach. Wspólna wygrana: 14,3% (losowe typy).
- `e2e.js` + `guard.js`: pełna gra (6 graczy, 12 rund) na 12 rozmiarach: 390×844, 844×390, 820×1180, 1180×820, 768×1024, 1024×768, 320×568, 360×740, 430×932, 1280×800, 667×300, 667×225. 0 błędów JS, nic nie nachodzi, odstępy min. 8 px, przyciski min. 44 px, tekst min. 16 px, górny pasek najwyżej 1/3 ekranu, dolny przycisk zawsze widoczny.
- Na telefonie i tablecie (pion i poziom) wszystko mieści się bez przewijania. Przewija się tylko lista graczy, gdy jest ich dużo. Na 320×568 i na bardzo niskim ekranie (667×300, 667×225) przewija się też lista karteczek, a na 667×225 także dłuższe opisy.
- `sensors.js`: udawany chód w przeglądarce (układ jak iPhone i jak Android): 9 kroków, w prawo, 6, w lewo, 4 policzone dokładnie. Odmowa i brak czujnika: gra idzie dalej ręcznie.
- `offline.js`: strona po pierwszej wizycie i kopia z pliku działają bez sieci, razem z filmem.

## Czego NIE sprawdziłem: prawdziwy telefon
Model chodu w `sim.js` daje 100% trafień, ale to tylko model. Do sprawdzenia na telefonie:

| Test | iPhone | Android |
|---|---|---|
| Menu, „Step counter check”, 10 kroków normalnie | | |
| 10 kroków powoli, na palcach | | |
| 10 kroków dziecka | | |
| skręt w lewo / w prawo / zawrócenie | | |
| pełna runda w pokoju (kroki i skręty na mapie) | | |
| ekran nie gaśnie przez 3 minuty | | |

Cel: 9–11 kroków na 10, każdy skręt zauważony.

## Pliki dla kupującego
1-START-HERE-Secret-Steps.pdf (2 strony) · 2-Secret-Steps-Printables-A4.pdf (8 stron) · 3-Secret-Steps-Printables-US-Letter.pdf (8 stron) · 4-Secret-Steps-Offline-copy.html (3,3 MB) · 5-Watch-How-To-Play.mp4 (101 s, napisy, bez dźwięku)

Wydruki: mata START, po 10 karteczek za 3, 2 i 1, 12 dublonów, opaska kapitana, tabela, etykieta na skrzynię.
