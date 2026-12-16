# AI Engineer full-stack: roadmapa i kurs

Interaktywna mapa nauki dla frontendowca, który chce zostać AI Engineerem: od Pythona, przez API modeli, ewaluację i RAG, po agentów i projektowanie systemów AI. Całość po polsku.

- **49 tematów** na mapie, **44 gotowych lekcji**, **144 fiszek** z wersją do druku
- Każdy temat mówi, po co jest, czego się nauczyć i kiedy uznać go za gotowy
- Lekcje mają schematy, quizy, uruchamialny kod i pytania z rozmów rekrutacyjnych
- Mosty z Vue, JavaScriptu i TypeScriptu do Pythona

🎭 Przykłady pochodzą z GearLoot, mojego marketplace'u z moderacją ofert przez AI. Maska przy temacie mówi, czy rozwiązanie już w nim działa, czy czeka na wdrożenie. 🟢 oznacza tematy do zrobienia przed pierwszym CV.

## Uruchomienie

Wymagany Docker.

```
docker compose up -d
```

Otwórz http://localhost:4180/. Inny port: ustaw zmienną `PORT`. Postęp zapisuje się lokalnie w `learning/progress.json`, którego Git nie śledzi.

## Układ repo

| Ścieżka | Co to jest |
|---|---|
| `ui/roadmap/data.json` | Treść mapy: etapy, tematy, projekty |
| `ui/roadmap/` | Mapa i podgląd lekcji, bez frameworka i bez budowania |
| `learning/lessons/<id>.md` | Lekcje. Nazwa pliku to `id` tematu |
| `learning/flashcards/` | Fiszki: dane, podgląd i druk |
| `api/server.py` | Zapis postępu, sama biblioteka standardowa Pythona |

## Format lekcji

Zwykły Markdown z kilkoma dodatkami:

- każdy `## nagłówek` staje się kartą w układzie dwóch kolumn,
- blok `flow Podpis` rysuje schemat z linii `kolor Tytuł | opis`,
- bloki `quiz Tytuł` i `picker Tytuł` przyjmują JSON i dają elementy do klikania,
- blok kodu z tytułem, np. `python Model Listing`, jest zwinięty.

## Stan

Etap „Produkcja” ma na razie same tematy na mapie, bez lekcji. Ceny modeli i wersje bibliotek sprawdzano w grudniu 2026. Przy tworzeniu lekcji pomagało AI.
