# SurpriseGames – zasady budowy gier (repo surprisegames.github.io)

Repo to strona GitHub Pages sklepu SurpriseGames na Etsy. Każdy push na main jest od razu publiczny.
Właściciel: Matt. Pisz do niego po polsku, krótko (czyta na telefonie). Decyzje o wyglądzie podejmuje Matt: pokazuj opcje A/B/C na jednym obrazku, on odpowiada literą.

## Podział pracy
- Jedna gra = jeden osobny wątek w Claude Code. Nie buduj dwóch gier w jednym wątku. Gdy Matt zaczyna inną grę, przypomnij mu o nowym wątku.
- Tutaj (Claude Code): kod gry, wydruki PDF, kopia offline, testy, push.
- Projekt „SurpriseGames” w Claude: pomysły, decyzje, zdjęcia, oferta, cena, publikacja na Etsy, Instagram, Pinterest.
- Nową grę prowadzimy według skilla „surprisegames-product-pipeline”; tutaj robimy sekcje 2–5 (zasady, wygląd, pliki, testy).

## Struktura
- Jedna gra = jeden folder (np. trip/, reading/). Wspólny kod w core/ (app.js: SSApp.store, toast, registerSW("../sw.js"), save code).
- Pliki gry z numerem wersji w index.html (?v=MMDDHHMM), żeby telefon nie mieszał starego kodu z nowym.
- Zapis postępów w localStorage pod kluczem „sg-<gra>”. Nie zmieniaj klucza opublikowanej gry (kupujący straciliby postępy).
- Fonty lokalnie (woff w folderze gry), bez CDN. Gra działa offline po pierwszym otwarciu.
- Gry testowe w folderze z sufiksem -test. Pamiętaj, że też są publiczne.

## Zasady treści (bezwzględne)
- Nigdy słowa „scary”. Nigdy starej nazwy „SavingsSurpriseShop”. Nigdy nazwiska Matta.
- Brak symbolu waluty w grze; kwoty całkowite albo połówki; suma zawsze równa celowi.
- Tylko własne postacie, nazwy, logo i grafiki. Żadnych cudzych marek ani postaci (GTA, Disney, Nintendo itd.).
- Gracz nigdy nie utyka: podpowiedź zamiast blokady.
- Logo SurpriseGames + SG w tym samym miejscu co w innych grach.
- Bez zmyślonych faktów i opinii.
- Gra ma być w miarę unikalna przez cały najdłuższy plan (np. 60 dni): ta sama misja/runda w identycznej formie najwyżej 2 razy w całej grze i nigdy, zanim gracz zagra we wszystkie pozostałe. Każde powtórzenie musi się wyraźnie różnić (miejsce, postać, pojazd, zwrot akcji, trudność). Przed oddaniem policz to dla najdłuższego planu i pokaż w raporcie.

## Wygląd i dostępność
- Telefon najpierw. Tekst min. 16 px, przyciski min. 44 px, dobry kontrast, prefers-reduced-motion.
- Każda gra działa w 4 układach: telefon pionowo, telefon poziomo, tablet pionowo, tablet poziomo. W każdym jest tak samo grywalna: wszystko widać, każdy przycisk da się kliknąć, listy i panele przewijają się palcem, dolny przycisk panelu zawsze widoczny.
- Jedno główne działanie na ekran; stawka i postęp zawsze widoczne.
- Układ ekranu, w każdym z 4 układów i także przy paskach przeglądarki (niski poziom ok. 667×225):
  - nic na siebie nie nachodzi: napisy, opisy, przyciski, powiadomienia, animacje, logo;
  - odstęp między przyciskami min. 8 px, przyciski min. 44 px;
  - zostaje dość miejsca na grę: górny pasek najwyżej 1/3 wysokości ekranu, powiadomienia nie zasłaniają środka i drogi;
  - panele, listy, suwaki i karty mają rozmiar dopasowany do ekranu: mieszczą się w całości albo przewijają palcem, a dolny przycisk jest zawsze widoczny;
  - wszystko mieści się na ekranie, nic nie wychodzi za krawędź.
- Bez zoomu przy szybkim klikaniu i bez „odbijania” strony: touch-action: manipulation, overscroll-behavior-y: none.

## Pliki dla kupującego (max 5, bez zip)
1-START-HERE-<Gra>.pdf (link, QR, zasady, co gdy coś nie działa) · 2-<Gra>-Printables-A4.pdf · 3-<Gra>-Printables-US-Letter.pdf · 4-<Gra>-Offline-copy.html (cała gra w jednym pliku) · 5 opcjonalnie.
Wydruki czytelne w czerni i bieli, druk 100%.

## Testy przed oddaniem (każdy scenariusz przed decyzją o publikacji)
- Symulacja silnika: tysiące gier, 0 błędów, suma się zgadza, brak martwych dni.
- Pełne przejście w przeglądarce (Playwright) od startu do końca, 0 błędów JS; zamknięcie i ponowne otwarcie bez utraty postępów.
- Ekrany w 7 rozmiarach: 320, 360, 390, 430, 768, 1280 i telefon poziomo. Nic poza ekranem, brak poziomego przewijania, nic nie nachodzi.
- Wszystkie testy i zrzuty robimy we wszystkich 4 układach (telefon pion/poziom, tablet pion/poziom), np. 390×844, 844×390 (też niski, ok. 667×300, jak w Safari z paskami), 768×1024, 1024×768. W każdym: przejście gry, panele z przewijaniem palcem, klikalność przycisków.
- Nachodzenie: w każdym układzie (plus niski poziom ok. 667×225, jak telefon z paskami przeglądarki) automatyczny strażnik podczas pełnego przejścia gry co chwilę sprawdza wszystkie widoczne napisy, przyciski, powiadomienia i animacje. Nic nie może na siebie nachodzić (wyjątek: rzecz całkiem zasłonięta nieprzezroczystym panelem). Ten sam strażnik sprawdza odstępy między przyciskami (min. 8 px), wielkość przycisków (min. 44 px), wysokość górnego paska (najwyżej 1/3 ekranu) i czy nic nie wychodzi za ekran. Każde wykrycie to zrzut i poprawka przed oddaniem.
- Zrzuty każdego stanu w każdym układzie oglądamy pod kątem odstępów i czytelności: start, panele, animacje, ekrany dnia i misji, powiadomienia, komunikaty.
- Kopia offline działa bez sieci. PDF-y: podgląd każdej strony.
- Teksty: brak „scary”, starej nazwy, nazwiska; jedna nazwa gry wszędzie.
- Krótki raport dla Matta po polsku i jeden arkusz zrzutów ekranu.

## Git
- Commit po każdym skończonym kroku, opis po angielsku, co się zmieniło.
- Nie wypychaj zmian w opublikowanej grze bez zgody Matta, jeśli zmieniają wygląd albo zasady gry (poprawki błędów są OK).
