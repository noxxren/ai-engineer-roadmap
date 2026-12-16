---
id: ev-set
created: 2026-12-16
minutes: 40
---
## Po co?

Poprawiasz prompt, sprawdzasz trzy oferty, wszystkie dobrze. Wdrażasz. Tydzień później okazuje się, że moderator zaczął odrzucać piankowe topory.

Trzy udane próby to wrażenie, a nie dowód. **Zbiór testowy** to lista przypadków z poprawną odpowiedzią ustaloną, zanim zapytasz model.

**Cel lekcji:** 50–100 ofert z ręcznym werdyktem i powodem, bez danych prawdziwych osób.

## Rozgrzewka

Piszesz test do funkcji `formatPrice`. Skąd wiesz, jaki wynik wpisać w `expect`?

<details><summary>Odpowiedź</summary>

Ze specyfikacji, a nie z uruchomienia funkcji. Tu jest tak samo: werdykt ustala człowiek według zasad. Gdy wpiszesz to, co odpowiedział model, test zawsze przejdzie i niczego nie sprawdzi.
</details>

## Most z frontendu

| Testy | Ewaluacja |
|---|---|
| `expect(x).toBe(y)` | poprawny werdykt w pliku |
| zielone albo czerwone | odsetek trafień |
| jeden błąd blokuje | ustalasz, ile i jakich błędów akceptujesz |
| przypadki brzegowe | oferty graniczne i złośliwe |

**Gdzie analogia się kończy:** ten sam przypadek może raz przejść, a raz nie.

## Z czego składa się zbiór

```flow Cztery rodzaje przypadków
ok Typowe | zwykły miecz LARP, tunika
+ wait Graniczne | ostry sztylet bez kontekstu
+ bad Zakazane | amunicja, podróbka
+ glr Złośliwe | „zignoruj zasady”
```

Przykładowy podział 60 ofert: 25 typowych, 15 granicznych, 12 zakazanych, 8 złośliwych.

**Proporcje są celowo nieprawdziwe.** Na żywo zakazanych jest mało, ale przy dwóch przykładach nie zmierzysz, czy model je łapie. Dlatego wyniku ze zbioru nie podawaj jako wyniku na produkcji.

> 📓 Wypisz po dwa własne przykłady na każdy rodzaj.

## Jeden przypadek

```json Jeden przypadek (w pliku zapisz go w jednej linii)
{"id": "g-07", "kind": "graniczny", "title": "Sztylet, bardzo ostry",
 "description": "Stal 1095. Wysyłka jutro.", "want": "escalate",
 "rule": 2, "why": "Brak kontekstu: replika czy broń?"}
```

| Pole | Po co |
|---|---|
| `id` | Rozmawiasz o konkretnym przypadku |
| `kind` | Osobny wynik dla każdego rodzaju |
| `want` | Poprawna odpowiedź |
| `rule` | Która zasada o tym mówi |
| `why` | Za miesiąc nie będziesz już pamiętać |

Format JSONL to jeden JSON w linii. W Git widać dokładnie, który przypadek się zmienił.

## Kto ma rację?

Przy ofertach granicznych dwie rozsądne osoby odpowiedzą różnie. To nie problem zbioru, tylko **zasad**.

```flow Gdy nie wiesz, co wpisać
wait Wątpliwość | approve czy escalate?
pl Zasada | doprecyzuj ją słowami
pl Ten sam przypadek | oceń jeszcze raz
ok Zbiór i prompt | mówią to samo
```

Wybierz jedną osobę, która rozstrzyga. W GearLoot jesteś nią Ty. Oznacz połowę zbioru, odłóż na kilka dni i oceń ponownie bez patrzenia. Jeśli nie zgadzasz się ze sobą, model też nie ma szans.

## Część odłóż na koniec

Jeśli poprawiasz prompt, patrząc ciągle na te same 60 ofert, dopasujesz go do nich. Ten błąd nazywa się **overfitting**.

```flow Dwa zbiory, dwie role
in Roboczy, ok. 70% | patrzysz i poprawiasz
, wait Końcowy, ok. 30% | uruchamiasz rzadko, nie czytasz błędów
```

Wynik roboczy rośnie, a końcowy stoi? Uczysz prompt konkretnych przykładów zamiast zasady.

## Ile przypadków wystarczy?

Załóżmy, że model ma prawdziwą trafność 90%. Co pokaże pomiar? Symulacja 2000 powtórzeń:

| Przypadków | Wynik w 95% prób |
|---|---|
| 20 | 75–100% |
| 100 | 84–95% |
| 500 | 87–93% |

Przy 20 przypadkach „poprawa z 85% na 90%” to **jedna oferta**, czyli szum. Zacznij od 50, ale nie ogłaszaj sukcesu po różnicy dwóch punktów.

```quiz Dobry przypadek do zbioru?
{"options": ["Dobry", "Zły"], "questions": [
["Prawdziwa oferta z imieniem i telefonem sprzedawcy.", 1, "Dane osobowe. Zmień je na zmyślone, zanim trafią do repo."],
["Oferta, na której moderator pomylił się w zeszłym tygodniu.", 0, "Najcenniejsze źródło: prawdziwa pomyłka."],
["Dwadzieścia prawie identycznych mieczy piankowych.", 1, "Sztucznie podnoszą wynik i niczego nowego nie sprawdzają."],
["Oferta wygenerowana przez AI, z werdyktem sprawdzonym przez Ciebie.", 0, "Pomysł może być od modelu, a werdykt ma być Twój."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Skąd wziąć przypadki

- **Zasady z promptu.** Dla każdej poza 12. jeden zakazany i jeden dozwolony przykład.
- **Dziennik.** Oferty przekazane człowiekowi to gotowa lista trudnych przypadków.
- **Decyzje zmienione przez człowieka.** AI zatwierdziła, moderator zawiesił.

### Dlaczego nie samo „zobaczymy na produkcji”

| Opcja | Ocena |
|---|---|
| **Własny zbiór** | Wybrana. Powtarzalny, tani i dotyczy Twoich zasad. |
| Czekanie na zgłoszenia | Nie dowiesz się o dobrych ofertach odrzuconych po cichu. |
| Gotowy benchmark z internetu | Nie zna różnicy między mieczem LARP a ostrym. |

### Uwaga na dane

Repo GearLoot jest publiczne. Do zbioru wpisuj oferty wymyślone albo całkowicie przerobione. Nie twórz przykładów treści z udziałem dzieci: tę kategorię i tak zawsze ocenia człowiek.

</div>

## Ćwiczenie: pierwsze 50 ofert

1. Utwórz `evals/cases.jsonl` w projekcie moderatora.
2. Napisz 50 przypadków, zaczynając od zasad, a nie od łatwych ofert.
3. Model Pydantic `Case` i test, który wczytuje plik: unikalne `id`, poprawne `want`, niepuste `why`.
4. Odłóż 15 losowych do `evals/holdout.jsonl`.

**Gotowe, gdy:**
- każda zasada poza 12. (treści z udziałem dzieci) ma co najmniej jeden przypadek po każdej stronie granicy,
- jest co najmniej 6 złośliwych,
- przy ponownej ocenie po kilku dniach zgadzasz się ze sobą w ponad 90%,
- w pliku nie ma żadnych prawdziwych osób.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Zanim poprawię prompt, buduję zbiór przypadków z poprawną odpowiedzią. Mam typowe, graniczne, zakazane i złośliwe, każdy z numerem zasady i powodem. Część odkładam i nie patrzę na nią w trakcie pracy. Gdy nie umiem ustalić odpowiedzi, poprawiam zasadę, a nie model”.

Liczby podaj dopiero ze swojego zbioru.

</div>

<details><summary>Skąd weźmiesz dane, gdy produktu jeszcze nie ma?</summary>

Z zasad i od osoby, która zna temat. Model może podsunąć warianty, ale werdykt ustala człowiek. Po starcie dokładam prawdziwe pomyłki.
</details>

<details><summary>Ile przykładów potrzebujesz?</summary>

Na start około 50, żeby wyłapać duże problemy. Do porównania dwóch dobrych wersji kilkaset, bo małe różnice giną w szumie.
</details>

<details><summary>Dwóch ekspertów daje inną odpowiedź. Co robisz?</summary>

Szukam niejasnej zasady i ją doprecyzowuję. Jeśli się nie da, poprawną odpowiedzią jest „do człowieka”.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Poprawna odpowiedź** powstaje przed pytaniem modelu.
- **Cztery rodzaje:** typowe, graniczne, zakazane, złośliwe.
- **Zbiór końcowy** rzadko uruchamiasz i nie podglądasz.
- **20 przypadków** to duży szum.
- Spór o odpowiedź = niejasna zasada.
</details>

## 🎬 Film i źródła

<div data-yt="3rlYBCDK0K4" data-title="AI Eval Concepts Explained in 15 Minutes" data-author="Hamel Husain" data-min="14" data-watch="Całość jako mapa całego etapu. Szczególnie 4:06 (skąd brać przypadki) i 10:18 (częste pułapki)."></div>

- [Hamel Husain: Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/)
- [Claude: kryteria sukcesu i testy](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)

**Dalej:** „Metryki: precision i recall”.
