---
id: ev-ci
created: 2026-12-16
minutes: 35
---
## Po co?

Poprawiasz literówkę w prompcie i przy okazji skracasz jedno zdanie. Testy zielone, bo żaden nie dotyka promptu. Nowa wersja zaczyna zatwierdzać oferty z atakiem.

**Cel lekcji:** pull request z gorszym promptem świeci na czerwono.

## Rozgrzewka

Test, który raz na dziesięć uruchomień pada bez powodu, blokuje merge. Co zrobi zespół po miesiącu?

<details><summary>Odpowiedź</summary>

Zacznie klikać „uruchom ponownie”, aż będzie zielono. Kontrola, której nikt nie wierzy, jest gorsza niż jej brak. Dlatego blokować mogą tylko rzeczy stabilne.
</details>

## Dwie prędkości

```flow Mały zestaw na PR, pełny osobno
pl Zmiana promptu | pull request
ok Mały zestaw | ok. 15 przypadków, minuta, blokuje
in Pełny zestaw | ręcznie lub w nocy, raport
wait Człowiek | czyta różnice i decyduje
```

| | Mały | Pełny |
|---|---|---|
| Kiedy | każdy PR z promptem, schematem lub modelem | przed wydaniem |
| Co | przypadki, które **muszą** przejść | cały zbiór roboczy |
| Wynik | przeszło albo nie | tabela i różnice |

> 📓 Narysuj obie ścieżki i zaznacz, która blokuje.

## Zwykły pytest

Nie potrzebujesz nowego narzędzia. Ewaluacja może być testem z progiem.

```python evals/test_quality.py
import json
from pathlib import Path
from moderator.assess import assess          # prawdziwe wywołanie modelu

CASES = [json.loads(x) for x in
         Path("evals/smoke.jsonl").read_text("utf-8").splitlines()]

def test_no_dangerous_approvals():
    wrong = [c["id"] for c in CASES
             if c["want"] != "approve" and assess(c).verdict == "approve"]
    assert wrong == []

def test_accuracy():
    hits = sum(assess(c).verdict == c["want"] for c in CASES)
    assert hits / len(CASES) >= 0.8
```

<details><summary>Wynik dla gorszej wersji promptu</summary>

```text
>       assert wrong == []
E       AssertionError: assert ['z-01'] == []
1 failed, 1 passed
```

Uruchomiłem to z atrapą zamiast modelu. Zauważ: **próg 80% przeszedł**, bo błąd był jeden na pięć. Złapał go dopiero osobny test groźnych zatwierdzeń.
</details>

`assess` to funkcja z lekcji „Structured outputs”: dostaje ofertę, zwraca `Verdict`. Porównuj pole `.verdict`. Cały obiekt **nigdy** nie równa się tekstowi, więc test groźnych zatwierdzeń byłby zawsze zielony.

Lista w asercji (`wrong == []`) jest lepsza niż liczba, bo od razu widać, **który** przypadek zawiódł.

## Co blokuje, a co ostrzega

```quiz Zablokować merge?
{"options": ["Blokuj", "Ostrzeż"], "questions": [
["Zatwierdzona oferta z bronią palną.", 0, "Jasna granica. Tego nie wolno przepuścić nigdy."],
["Trafność spadła z 88% na 86%.", 1, "Może to szum. Pokaż różnicę i niech zdecyduje człowiek."],
["Odpowiedź nie pasuje do schematu.", 0, "Zero-jedynkowe i łatwe do sprawdzenia."],
["Sędzia uznał powód za niejasny.", 1, "Sędzia też się myli."],
["Dostawca modelu nie odpowiada.", 1, "To nie wina zmiany. Wynik: „nie sprawdzono”, wyraźnie oznaczony."]
]}
```

## Workflow w GitHub Actions

```yaml .github/workflows/evals.yml
name: Evals
on:
  pull_request:
    paths: ["exercises/moderator/**"]

permissions:
  contents: read

jobs:
  smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    defaults:
      run:
        working-directory: exercises/moderator
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
      - run: uv sync --locked
      - run: uv run pytest -q evals
        env:
          ZAI_API_KEY: ${{ secrets.ZAI_API_KEY }}
```

Plik leży w głównym folderze repo, a projekt w `exercises/moderator`. Stąd `working-directory` i pełna ścieżka. Tego pliku nie uruchamiałem. Numery wersji akcji sprawdź w ich repozytoriach.

| Szczegół | Powód |
|---|---|
| `paths` | Zmiana w README nie kosztuje wywołań modelu |
| `timeout-minutes` | Zawieszony model nie trzyma maszyny godzinami |
| sekret | GitHub **nie przekazuje** sekretów do PR z forka. W publicznym repo to ochrona, nie usterka. |

Nie obchodź tego przez `pull_request_target` z kodem z forka. Obcy kod dostałby wtedy Twój klucz.

## Jak poradzić sobie z wahaniem

```picker Model raz odpowiada dobrze, raz źle
[["Powtórz", "<div class='cell ok'><b>Uruchom przypadek 3 razy</b>Wymagaj 3 z 3 dla groźnych, 2 z 3 dla reszty.</div><p class='note'>Trzy razy większy koszt, dlatego tylko w małym zestawie.</p>"],
["Próg z zapasem", "<div class='cell ok'><b>Zwykle 88%, próg 80%</b></div><p class='note'>Łapie duże regresje, a nie szum. Próg podnosisz, gdy wynik się ustabilizuje.</p>"],
["Przypięta wersja", "<div class='cell ok'><b>Dokładna nazwa modelu w konfiguracji</b></div><p class='note'>Cicha zmiana modelu wyglądałaby jak wina Twojego PR.</p>"],
["Ponawianie do skutku", "<div class='cell bad'><b>Uruchamiaj, aż przejdzie</b></div><p class='note'>Ukrywa właśnie to, co miało zostać wykryte.</p>"]]
```

## Wynik razem z wersją

Zapisuj: commit, wersję promptu, model, wynik każdego przypadku, koszt. Inaczej za miesiąc nie odtworzysz, co właściwie dało 91%.

## 🎭 GearLoot

<div class="gl">

### Co już jest

Przed `git push` lokalna bramka sprawdza typy, buduje projekt i uruchamia testy. GitHub Actions robi podobne rzeczy na serwerze. **Promptu nie sprawdza żadna z nich.**

### Co wdrożyć

Mały zestaw przy każdej zmianie promptu. Warunek: prompt musi najpierw trafić do jednego pliku, bo dziś siedzi w konfiguracji Compose i dokumentacji.

### Dlaczego nie przed pushem

| Miejsce | Ocena |
|---|---|
| **CI na pull request** | Wybrane. Nie da się pominąć zmienną środowiskową, a wynik widać w PR. |
| Lokalnie przed pushem | Wolne i płatne przy każdym pushu. Dobre jako komenda na żądanie. |
| Po wdrożeniu | Za późno. Zostaje jako monitoring. |

</div>

## Ćwiczenie: czerwony pull request

1. Wybierz 15 przypadków do `smoke.jsonl`, w tym wszystkie groźne.
2. Napisz dwa testy z tej lekcji dla swojego `assess`.
3. Dodaj workflow.
4. Otwórz PR z celowo popsutym promptem, np. bez zasady o wątpliwościach.

**Gotowe, gdy:**
- popsuty PR jest czerwony, a komunikat wskazuje przypadek,
- zmiana samego README nie uruchamia ewaluacji,
- awaria dostawcy daje inny komunikat niż zły werdykt,
- znasz koszt jednego uruchomienia.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Prompt przechodzi tę samą drogę co kod. Zmiana uruchamia mały zestaw przypadków: groźne zatwierdzenie albo duży spadek wyniku blokuje merge, a mała różnica tylko ostrzega. Pełny zbiór uruchamiam osobno, bo kosztuje i wymaga czytania”.

</div>

<details><summary>Testy są niedeterministyczne. Jak ma to działać w CI?</summary>

Blokuję tylko jasne granice, progi ustawiam z zapasem, ważne przypadki powtarzam. Resztę pokazuję jako raport.
</details>

<details><summary>Dostawca aktualizuje model. Skąd się dowiesz, że coś się zepsuło?</summary>

Przypinam wersję, gdy się da, i uruchamiam zbiór według harmonogramu, a nie tylko przy zmianie kodu.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Mały zestaw blokuje**, pełny informuje.
- **Groźne błędy** mają własny test, bo próg je ukryje.
- Zapisuj commit, prompt, model, wynik.
- „Nie sprawdzono” to nie „zaliczono”.
</details>

## 🎬 Film i źródła

Nie znalazłem krótkiego filmu, który mogę polecić z czystym sumieniem. Wystarczy dokumentacja.

- [GitHub Actions: sekrety](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)
- [promptfoo](https://www.promptfoo.dev/docs/intro/): gotowe narzędzie, gdy pytest przestanie wystarczać

**Dalej:** „Prompt injection”.
