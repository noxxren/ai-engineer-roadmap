---
id: py-test
created: 2026-12-16
minutes: 35
widget: true
---
## Po co?

Zmieniasz parser odpowiedzi modelu. Skąd wiesz, że nadal odrzuca zły JSON? Możesz pytać prawdziwy model przy każdej zmianie, ale to kosztuje, trwa i za każdym razem daje inną odpowiedź.

**Cel lekcji:** testujesz swój kod szybko i za darmo, a model zastępujesz atrapą.

## Rozgrzewka

Który z tych testów ma sens jako zwykły test automatyczny?

- A: „Parser zwraca `other` dla odpowiedzi, która nie jest JSON-em”.
- B: „Model poprawnie rozpoznaje zakazaną broń”.

<details><summary>Odpowiedź</summary>

A. Wynik zależy tylko od Twojego kodu i zawsze jest taki sam. B zależy od modelu, więc mierzysz go **ewaluacją** na wielu przykładach i patrzysz na odsetek, a nie na jeden zielony test.
</details>

## Most z frontendu

| Vitest | pytest |
|---|---|
| `expect(x).toBe('spam')` | `assert x == "spam"` |
| `test('opis', () => {…})` | `def test_opis():` |
| `test.each([…])` | `@pytest.mark.parametrize` |
| `beforeEach` | `@pytest.fixture` |
| `vi.fn()` | zwykła funkcja albo `Mock` |
| `expect(f).toThrow()` | `with pytest.raises(Error):` |
| `npx vitest run` | `uv run pytest` |

**Gdzie analogia się kończy:** test prosi o fixture **nazwą parametru**. Nie ma importu ani `beforeEach`, pytest sam ją podstawia.

## Zwykły test czy ewaluacja?

<div class="widget" id="kind"></div>

## Kod do testowania

Klasyfikator zgłoszeń. Zwróć uwagę na `ask_model`: model jest **podawany z zewnątrz**, dzięki czemu w teście łatwo go podmienić.

```python src/moderator/reports.py
import json

KINDS = {"spam", "scam", "other"}


def parse_kind(raw: str) -> str:
    try:
        kind = json.loads(raw).get("kind")
    except (json.JSONDecodeError, AttributeError):
        return "other"
    return kind if isinstance(kind, str) and kind in KINDS else "other"


def classify(text: str, ask_model) -> str:
    return parse_kind(ask_model(text))
```

Po co `AttributeError`? JSON `[]` jest poprawny, ale lista nie ma metody `.get`. Z kolei `isinstance` chroni przed `{"kind": ["spam"]}`: listy nie da się szukać w zbiorze.

## Testy

Plik nazwij `test_*.py`, a funkcje zaczynaj od `test_`. Inaczej pytest ich nie znajdzie.

```python tests/test_reports.py
import pytest
from moderator.reports import classify, parse_kind


def test_poprawna_odpowiedz():
    assert parse_kind('{"kind": "spam"}') == "spam"


@pytest.mark.parametrize("raw", ["spam", '{"type": "spam"}', '{"kind": "SPAM"}', "[]"])
def test_zla_odpowiedz_daje_other(raw):
    assert parse_kind(raw) == "other"


@pytest.fixture
def fake_model():
    calls = []

    def ask(text):
        calls.append(text)
        return '{"kind": "scam"}'

    ask.calls = calls
    return ask


def test_pyta_model_raz(fake_model):
    assert classify("Przelej zaliczkę poza serwisem", fake_model) == "scam"
    assert len(fake_model.calls) == 1
```

```powershell Uruchom testy
uv add --dev pytest
uv run pytest -q
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
......                                                                   [100%]
6 passed
```

Trzy funkcje, ale **sześć** testów: `parametrize` uruchamia jedną funkcję dla każdego z czterech przypadków.
</details>

## Gdy test nie przechodzi

```python Test z błędnym oczekiwaniem
def test_wielkie_litery():
    assert parse_kind('{"kind": "SPAM"}') == "spam"
```

<details><summary>Co pokaże pytest?</summary>

```text
>       assert parse_kind('{"kind": "SPAM"}') == "spam"
E       AssertionError: assert 'other' == 'spam'
E         - spam
E         + other
```

Linia z `-` to oczekiwana wartość, `+` to otrzymana. Zwykły `assert` wystarcza, bo pytest sam rozpisuje szczegóły.
</details>

Zanim poprawisz kod, zapytaj: **czy to kod jest zły, czy oczekiwanie?** Tu `SPAM` łamie umowę, więc `other` jest poprawne.

## Atrapa modelu

<figure>
<div class="scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="Ten sam kod dostaje prawdziwy model na produkcji albo atrapę w teście">
<defs><marker id="t1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="in" x="10" y="20" width="220" height="75"/><text class="b" x="120" y="52" text-anchor="middle">Prawdziwy model</text><text class="s" x="120" y="76" text-anchor="middle">sekundy, koszt, różne odpowiedzi</text>
<rect class="pl" x="10" y="140" width="220" height="75"/><text class="b" x="120" y="172" text-anchor="middle">Atrapa w teście</text><text class="s" x="120" y="196" text-anchor="middle">milisekundy, zawsze to samo</text>
<rect class="glr" x="300" y="78" width="190" height="80"/><text class="b" x="395" y="112" text-anchor="middle">classify</text><text class="s" x="395" y="136" text-anchor="middle">nie wie, kto odpowiada</text>
<rect class="ok" x="560" y="78" width="150" height="80"/><text class="b" x="635" y="112" text-anchor="middle">Wynik</text><text class="s" x="635" y="136" text-anchor="middle">sprawdza assert</text>
<path class="ln" d="M232 58L296 102" marker-end="url(#t1)"/><path class="ln" d="M232 178L296 134" marker-end="url(#t1)"/><path class="ln" d="M492 118H556" marker-end="url(#t1)"/>
</svg>
</div>
<figcaption>Podawanie zależności z zewnątrz znasz z props w Vue: komponent nie wie, skąd przyszły dane.</figcaption>
</figure>

**Atrapa sprawdza Twój kod, a nie model.** Zielone testy nie mówią nic o jakości odpowiedzi.

> 📓 Narysuj schemat i dopisz, co testuje atrapa, a czego nie.

## 🎭 GearLoot

<div class="gl">

### Co już działa

Backend moderacji ma testy integracyjne: kolejkę, werdykty i pierwszeństwo człowieka. Plik: `apps/server/tests/integration/ai-moderation.test.ts`.

### Czego brakuje

Parser odpowiedzi modelu i obsługa błędów są kodem JavaScript w węzłach n8n. **Żaden test ich nie obejmuje**, choć to one decydują, czy oferta trafi do człowieka.

### Co wdrożyć i dlaczego

Przenieść parser do serwisu w Pythonie i objąć testami. To jeden z głównych argumentów za wyjściem z n8n: logikę w repo da się testować i przeglądać.

</div>

## Ćwiczenie: testy `parse_verdict`

Przetestuj funkcję z lekcji „Type hints i Pydantic” w `tests/test_verdict.py`:

1. Poprawny werdykt.
2. Cztery złe odpowiedzi jednym testem z `parametrize`.
3. Powód dłuższy niż 1000 znaków.
4. Dopisz `moderate(text, ask_model)`, która woła model i przekazuje odpowiedź do `parse_verdict`. Sprawdź atrapą rzucającą `TimeoutError`, że wynikiem jest `escalate`.

**Gotowe, gdy:**
- testy działają bez internetu i trwają poniżej sekundy,
- celowo psujesz jedną linię kodu i co najmniej jeden test robi się czerwony,
- nazwa testu mówi, co się zepsuło.

<details><summary>Podpowiedź</summary>

Atrapa nie musi być fixture. Zwykła funkcja z `raise` wystarczy. Krok z psuciem kodu jest najważniejszy: test, który nigdy nie pada, niczego nie pilnuje.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**20 sekund:** „Rozdzielam dwie rzeczy. Mój kod wokół modelu testuję zwykłymi testami z atrapą: zły JSON, brak pola, przekroczony czas. Jakość samego modelu mierzę ewaluacją na zbiorze przykładów. Jedno nie zastąpi drugiego”.

</div>

<details><summary>Jak testować coś, co daje różne odpowiedzi?</summary>

Deterministyczną część zwykłymi testami, z modelem zastąpionym atrapą. Niedeterministyczną ewaluacją: wiele przykładów, metryka i próg.
</details>

<details><summary>Czy atrapy nie dają fałszywego spokoju?</summary>

Dają, jeśli odpowiadają tylko tak, jak bym chciał. Dlatego karmię je prawdziwymi złymi odpowiedziami z logów i mam osobno kilka testów z prawdziwym modelem.
</details>

## Sprawdź się

<details><summary>1. Po co <code>parametrize</code>, skoro można użyć pętli w teście?</summary>

W pętli pierwszy błąd zatrzymuje resztę. Z `parametrize` każdy przypadek to osobny test, więc od razu widać, które padły.
</details>

<details><summary>2. Skąd pytest wie, co podać do <code>test_pyta_model_raz(fake_model)</code>?</summary>

Szuka fixture o tej samej nazwie co parametr i przekazuje to, co zwróciła.
</details>

> 📓 Z pamięci: `assert`, `parametrize`, `fixture` i różnica między testem a ewaluacją.

## 🎬 Film i źródła

<div data-yt="YbpKMIUjvK8" data-title="How To Write Unit Tests in Python • Pytest Tutorial" data-author="pixegami" data-min="35" data-watch="Film jest długi, wystarczą dwa fragmenty. Od 5:00 do 17:30: pierwsze testy i sprawdzanie wyjątków. Od 23:40 do 27:45: fixture. Dalej autor pokazuje Mock z biblioteki standardowej."></div>

- [pytest: pierwsze kroki](https://docs.pytest.org/en/stable/getting-started.html)
- [pytest: parametrize](https://docs.pytest.org/en/stable/how-to/parametrize.html)
- [pytest: fixture](https://docs.pytest.org/en/stable/how-to/fixtures.html)

**Dalej:** próbna rozmowa #0. Napisz agentowi „przepytaj mnie z Pythona”.
