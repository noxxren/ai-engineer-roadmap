---
id: rag-chunk
created: 2026-12-16
minutes: 35
---
## Po co?

**RAG** (Retrieval-Augmented Generation) działa tak: znajdź pasujące fragmenty, dołóż je do promptu, dopiero potem poproś o odpowiedź.

Jeśli fragment kończy się w połowie zdania, żaden model tego nie naprawi. **Większość problemów z RAG powstaje tutaj**, zanim pojawi się AI.

**Cel lekcji:** porównujesz dwa sposoby podziału na tych samych pytaniach.

## Rozgrzewka

Dzielisz duży komponent Vue na mniejsze. Tniesz co 100 linii?

<details><summary>Odpowiedź</summary>

Nie, dzielisz według odpowiedzialności. Dokument też tniesz tam, gdzie kończy się myśl.
</details>

## RAG w całości

```flow Raz: przygotowanie
pl Dokument | regulamin
wait Podział | na fragmenty
in Embedding | wektor każdego
ok Baza | tekst, wektor, metadane
```

```flow Przy każdym pytaniu
in Pytanie | „czy płacić z góry?”
ok Wyszukanie | 3–5 fragmentów
in Model | pytanie i fragmenty
pl Odpowiedź | ze źródłem
```

Ta lekcja dotyczy drugiego pudełka w pierwszym rzędzie.

> 📓 Przerysuj oba rzędy. Zaznacz, gdzie płacisz raz, a gdzie za każdym razem.

## Trzy podziały, jeden test

18 punktów regulaminu GearLoot w skróconej wersji i 15 pytań, takich jak „Czy płacić z góry?”. Sprawdziłem, czy właściwy punkt jest w pierwszej trójce:

| Podział | Fragmentów | W trójce | Znaków w trójce |
|---|---|---|---|
| **Jeden punkt** | 18 | **14 z 15** | 288 |
| Cały paragraf | 8 | 13 z 15 | 678 |
| Co 100 znaków | 18 | **8 z 15** (cały punkt), 13 z 15 (choć połowa) | 296 |

```picker Dlaczego tak wyszło?
[["Co 100 znaków", "<div class='cell bad'><b>„ta musi mieć przypisaną co najmniej jedną domenę tematyczną zgodną z rzeczywistym charakterem przedm”</b></div><p class='note'>Prawdziwy fragment z testu. Zaczyna się i kończy w środku słowa, a punkt jest rozbity na dwa kawałki.</p>"],
["Cały paragraf", "<div class='cell wait'><b>Kilka tematów w jednym wektorze</b></div><p class='note'>Trafia prawie tak samo, ale model dostaje ponad dwa razy więcej tekstu, a źródło jest mniej dokładne.</p>"],
["Jeden punkt", "<div class='cell ok'><b>Jedna myśl, jeden wektor</b></div><p class='note'>Autor dokumentu sam już go podzielił. Skorzystaj z tego.</p>"]]
```

**Czytaj uważnie ten wynik.** Trafienie liczę, gdy fragment zawiera co najmniej 80% punktu, a po cięciu co 100 znaków 7 z 15 punktów nie mieści się w żadnym fragmencie. Wyszukiwanie działa więc podobnie, ale model dostaje **urwane zdania**.

Przy okazji: jedna liczba bez sposobu liczenia potrafi oszukać. A 15 pytań to mało, więc różnica 14 i 13 to jedno pytanie.

## Jak dobrać podział

| Rodzaj tekstu | Podział |
|---|---|
| Regulamin, dokumentacja | nagłówki i punkty |
| Oferta, zgłoszenie | całość, bo jest krótka |
| FAQ | pytanie razem z odpowiedzią |
| Długi artykuł | akapity, z małą zakładką |
| Kod | funkcja lub klasa |
| Tabela | wiersz razem z nagłówkami kolumn |

**Zakładka** to powtórzenie końca poprzedniego fragmentu na początku następnego. Ratuje zdania na granicy, ale powiększa bazę. Przy podziale według sensu często jest zbędna.

## Fragment musi być zrozumiały bez reszty

„Operator rozpatruje je w terminie 14 dni.” Co rozpatruje? Po wycięciu z dokumentu nie wiadomo.

```flow Dodaj kontekst przed embeddingiem
bad Sam fragment | „…je w terminie 14 dni”
pl Dopisek | Regulamin › Reklamacje
ok Nowy fragment | nagłówek i treść
```

Najtaniej dokleić ścieżkę nagłówków. Droższa wersja: model pisze jedno zdanie kontekstu dla każdego fragmentu. Anthropic podaje, że takie dopiski zmniejszyły liczbę nieudanych wyszukań o 35%, a razem z wyszukiwaniem po słowach o 49%. To ich dane i ich dokumenty, u siebie zmierz.

## Metadane

```json Fragment w bazie
{"text": "Regulamin › Płatności: Operator zaleca…",
 "source": "regulamin", "section": "§6.3",
 "url": "/regulamin#6-3", "version": "2026-09-14",
 "visibility": "public"}
```

| Pole | Do czego |
|---|---|
| `source`, `section`, `url` | Link do źródła w odpowiedzi |
| `version` | Usunięcie starej wersji |
| `visibility` | Filtr uprawnień **przed** wyszukaniem |

## Aktualizacja i usuwanie

Najczęstszy zapomniany błąd: regulamin się zmienił, a w bazie leżą **obie** wersje. Asystent cytuje tę starą.

```quiz Co zrobić?
{"options": ["Dobrze", "Źle"], "questions": [
["Nowa wersja dokumentu: dodaj nowe fragmenty i zostaw stare.", 1, "Dwie sprzeczne odpowiedzi w jednej bazie."],
["W jednej transakcji usuń fragmenty dokumentu i wstaw nowe.", 0, "Nikt nie zobaczy pustej bazy ani mieszanki."],
["Oferta sprzedana: usuń ją z wyszukiwania.", 0, "Albo odfiltruj po statusie w tym samym zapytaniu."],
["Przelicz wszystko co noc, na wszelki wypadek.", 1, "Koszt bez potrzeby. Porównaj skrót treści i licz tylko zmienione."]
]}
```

## Czy w ogóle potrzebujesz RAG?

Cały regulamin GearLoot to kilka stron. Zmieści się w prompcie.

| Sytuacja | Wybór |
|---|---|
| Mały, stały zbiór | Wklej całość, skorzystaj z cache promptów |
| Duży lub zmienny zbiór | RAG |
| Różne uprawnienia użytkowników | RAG z filtrem |

Anthropic radzi pominąć RAG, gdy wiedza ma mniej niż ok. 200 tysięcy tokenów. Dojdą jednak koszt i czas każdego pytania, więc licz oba warianty.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

| Źródło | Podział | Dlaczego |
|---|---|---|
| Regulamin | punkt z nazwą paragrafu | Odpowiedź wskazuje konkretny punkt |
| Oferta | cała | Krótka, jeden temat |
| Cennik PRO | jeden plan to jeden fragment | Limity nie mogą się pomieszać |

### Praktyczna przeszkoda

Regulamin jest dziś szablonem HTML wewnątrz `TermsView.vue`. Wyciąganie tekstu z komponentu jest kruche. Lepiej trzymać treść w jednym pliku z danymi i z niego budować **i stronę, i wyszukiwanie**.

### Uczciwie

Dla samego regulaminu wystarczy wklejenie całości. RAG ma sens przy ofertach, bo jest ich dużo i stale się zmieniają. Regulamin to dobry mały poligon z łatwymi do sprawdzenia odpowiedziami.

</div>

## Ćwiczenie: dwa podziały

1. Weź dokument z numerowanymi punktami, np. własny regulamin.
2. Napisz 20 pytań językiem zwykłego użytkownika i wskaż właściwy punkt.
3. Porównaj podział na punkty z podziałem co 500 znaków.
4. Dodaj ścieżkę nagłówków i zmierz ponownie.

**Gotowe, gdy:**
- masz tabelę: podział, trafienia w trójce, średnia długość,
- pytania nie kopiują słów z dokumentu,
- ponowne wczytanie dokumentu nie tworzy duplikatów,
- umiesz powiedzieć, kiedy RAG byłby zbędny.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Dzielę dokument według jego struktury, a nie liczby znaków. Na małym teście z regulaminem podział na punkty oddał cały właściwy punkt w 14 z 15 pytań, a cięcie co 100 znaków tylko w 8, bo rozrywało punkty na kawałki. Do fragmentu doklejam nagłówek i metadane: źródło, wersję i widoczność”.

To pomiar z tej lekcji. Na rozmowie podaj własny.

</div>

<details><summary>Kiedy RAG jest zbędny i wystarczy długi kontekst?</summary>

Gdy zbiór jest mały, rzadko się zmienia i wszyscy mogą widzieć wszystko. Z cache promptów bywa to też tańsze w utrzymaniu.
</details>

<details><summary>Jaki rozmiar fragmentu jest najlepszy?</summary>

Taki, który zawiera jedną pełną myśl. Zaczynam od struktury dokumentu, a potem porównuję warianty na pytaniach.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Tnij według sensu**, nie znaków.
- **Fragment** ma być zrozumiały bez reszty.
- **Metadane:** źródło, wersja, uprawnienia.
- **Aktualizacja** usuwa stare w tej samej transakcji.
- Mały zbiór? **Może bez RAG.**
</details>

## 🎬 Film i źródła

<div data-yt="ZTOtxiWb2bE" data-title="Chunking Strategies Explained" data-author="Redis" data-min="8" data-watch="Całość. Przy każdej metodzie pomyśl, czy pasuje do regulaminu, czy do oferty."></div>

- [Anthropic: Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)

**Dalej:** „Baza wektorowa: pgvector”.
