---
id: py-async
created: 2026-12-16
minutes: 35
widget: true
---
## Po co?

Jedna odpowiedź modelu trwa np. 3 sekundy. Ocena 100 ofert po kolei to 5 minut czekania. Program przez ten czas prawie nic nie robi, tylko **czeka na sieć**.

**Cel lekcji:** wysyłasz wiele zapytań naraz, ale z limitem, a jedna awaria nie psuje reszty.

## Rozgrzewka

Każde `ask()` trwa sekundę. Ile potrwa każda wersja?

```js Dwie wersje
// A
for (const o of [1, 2, 3]) await ask(o)

// B
await Promise.all([1, 2, 3].map(ask))
```

<details><summary>Odpowiedź</summary>

A: ok. 3 sekundy, bo każde czeka na poprzednie. B: ok. 1 sekundę. W Pythonie `Promise.all` nazywa się `asyncio.gather`.
</details>

## Most z frontendu

| JavaScript | Python |
|---|---|
| `async function f()` | `async def f():` |
| `await ask()` | `await ask()` |
| `Promise.all([…])` | `asyncio.gather(…)` |
| `Promise.allSettled([…])` | `gather(…, return_exceptions=True)` |
| `AbortSignal.timeout(30000)` | `async with asyncio.timeout(30):` |
| `setTimeout` w `Promise` | `await asyncio.sleep(1)` |

**Gdzie analogia się kończy:**
- Pętlę zdarzeń trzeba uruchomić jawnie: `asyncio.run(main())`.
- Wywołanie `ask()` bez `await` **niczego nie zaczyna**. W JS Promise ruszyłby od razu.

## Po kolei czy naraz

`asyncio.sleep` udaje tu czekanie na model. Zapisz jako plik w `src/moderator/` i uruchom.

```python Porównanie czasu
import asyncio
import time

async def moderate(i):
    await asyncio.sleep(1)
    return f"oferta {i}: approve"

async def main():
    t = time.perf_counter()
    for i in range(3):
        await moderate(i)
    print(f"po kolei: {time.perf_counter() - t:.1f} s")

    t = time.perf_counter()
    results = await asyncio.gather(*(moderate(i) for i in range(3)))
    print(f"naraz: {time.perf_counter() - t:.1f} s", results)

asyncio.run(main())
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
po kolei: 3.0 s
naraz: 1.0 s ['oferta 0: approve', 'oferta 1: approve', 'oferta 2: approve']
```

`*` rozpakowuje elementy na osobne argumenty, jak `...` w JS. Wyniki wracają w kolejności zapytań, nawet jeśli ostatnie skończyło się pierwsze.
</details>

## Kelner, a nie armia kucharzy

<figure>
<div class="scroll">
<svg viewBox="0 0 720 230" role="img" aria-label="Jeden wątek wysyła trzy zapytania i czeka na wszystkie równocześnie">
<text class="b" x="10" y="28">Jeden wątek Pythona</text>
<rect class="ok" x="10" y="45" width="40" height="36"/><rect class="ok" x="54" y="45" width="40" height="36"/><rect class="ok" x="98" y="45" width="40" height="36"/><text class="s" x="74" y="100" text-anchor="middle">wysyła</text>
<rect class="ok" x="560" y="45" width="40" height="36"/><rect class="ok" x="604" y="45" width="40" height="36"/><rect class="ok" x="648" y="45" width="40" height="36"/><text class="s" x="624" y="100" text-anchor="middle">odbiera</text>
<text x="350" y="69" text-anchor="middle">w tym czasie wolny</text><path class="ln dash" d="M145 63H255M445 63H552"/>
<text class="b" x="10" y="136">Model po drugiej stronie sieci</text>
<rect class="in" x="50" y="148" width="510" height="20"/><rect class="in" x="94" y="174" width="510" height="20"/><rect class="in" x="138" y="200" width="510" height="20"/>
</svg>
</div>
<figcaption>Kelner przyjmuje trzy zamówienia i nie stoi przy kuchence. Gotuje kto inny.</figcaption>
</figure>

**Async pomaga przy czekaniu, a nie przy liczeniu.** Ciężkich obliczeń nie przyspieszy. Zwykłe `time.sleep` albo biblioteka bez wsparcia async zatrzyma całą kolejkę.

> 📓 Narysuj trzy zapytania po kolei i naraz, z osią czasu.

## Limit: semafor

Dostawca modelu ogranicza liczbę zapytań. Gdy wyślesz 100 naraz, zobaczysz błąd 429. Semafor wpuszcza tylko tyle zadań, ile pozwolisz. Ogranicza jednak zapytania **naraz**, a dostawcy często liczą też zapytania i tokeny na minutę. Błąd 429 i tak trzeba obsłużyć.

```python Najwyżej 5 naraz
sem = asyncio.Semaphore(5)

async def limited(i):
    async with sem:              # czeka, aż zwolni się miejsce
        return await moderate(i)
```

Przesuń suwak i zobacz, jak limit zmienia czas:

<div class="widget" id="lanes"></div>

## Gdy jedno zapytanie zawiedzie

Domyślnie `gather` rzuca pierwszy błąd i tracisz dostęp do pozostałych wyników. `return_exceptions=True` oddaje błędy jako zwykłe elementy listy.

```python Wyniki razem z błędami
import asyncio

async def ask(i):
    if i == 7:
        raise RuntimeError("429")
    return i

async def main():
    results = await asyncio.gather(*(ask(i) for i in range(20)), return_exceptions=True)
    print(results[6:9])

asyncio.run(main())
```

<details><summary>Wynik</summary>

```text
[6, RuntimeError('429'), 8]
```
</details>

Każde zapytanie powinno też mieć limit czasu. Po jego przekroczeniu dostajesz `TimeoutError`.

```python Limit czasu
async with asyncio.timeout(30):
    result = await moderate(1)
```

## 🎭 GearLoot

<div class="gl">

### Co już działa

Workflow w n8n pobiera do 20 ofert i ocenia je **po jednej** (`batchSize: 1`). Przy małym ruchu to wystarcza i jest proste.

### Co wdrożyć

Skrypt ewaluacji, który oceni cały zbiór testowy z limitem równoległych zapytań. Wynik: lista werdyktów i osobna lista błędów.

### Dlaczego tak

| Opcja | Ocena |
|---|---|
| **Async z semaforem** | Wybrana. Szybko i bez zalewania dostawcy. |
| Po kolei | Dobre na produkcji przy małym ruchu. Ewaluacja trwałaby tak długo, że nikt by jej nie uruchamiał. |
| Wszystko naraz | Kończy się błędami 429. |
| Wątki | Też zadziałają, ale trudniej nimi sterować, a FastAPI i klienci modeli wspierają async. |

### O czym powiedzieć uczciwie

Samej moderacji async dziś nie przyspieszy w sposób, który ktoś zauważy. Korzyść jest w ewaluacji.

</div>

## Ćwiczenie: 20 ofert

W `src/moderator/batch.py` napisz `run_batch(offers, ask, limit)`:

- wysyła najwyżej `limit` zapytań naraz,
- każde ma limit czasu,
- zwraca dwie listy: wyniki i błędy, oba z numerem oferty.

Zamiast modelu użyj funkcji, która śpi losowo 0,1–1 s, a dla jednej oferty rzuca błąd.

**Gotowe, gdy:**
- 20 ofert kończy się wyraźnie szybciej niż po kolei,
- jeden błąd nie kasuje 19 wyników,
- licznikiem pokazujesz, że nigdy nie działa więcej niż `limit` zapytań.

<details><summary>Podpowiedź 1: limit czasu</summary>

Gdzie postawić `asyncio.timeout`: przed wejściem do semafora czy w środku? Pomyśl, czy czas oczekiwania w kolejce ma się liczyć.
</details>

<details><summary>Podpowiedź 2: rozdzielenie wyników</summary>

Po `gather` przejdź po wynikach z `enumerate` i sprawdź `isinstance(r, Exception)`.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**20 sekund:** „Wywołania modelu to głównie czekanie na sieć, więc wysyłam je współbieżnie. Semafor ogranicza liczbę zapytań naraz, każde zapytanie ma limit czasu, a pojedynczy błąd trafia na osobną listę, zamiast przerywać całość”.

</div>

<details><summary>Kiedy async nic nie da?</summary>

Przy obliczeniach zajmujących procesor. Jest jeden wątek, więc liczenie blokuje resztę. Wtedy potrzebne są osobne procesy.
</details>

<details><summary>Dostajesz błędy 429. Co robisz?</summary>

Zmniejszam limit współbieżności i ponawiam z rosnącą przerwą, z ograniczoną liczbą prób. Jeśli dostawca podaje, kiedy wrócić, trzymam się tego.
</details>

<details><summary>Czym różni się współbieżność od równoległości?</summary>

Współbieżność to przeplatanie wielu zadań, nawet na jednym wątku. Równoległość to wykonywanie ich w tej samej chwili na wielu rdzeniach.
</details>

## Sprawdź się i zapisz

<details><summary>1. Widzisz „coroutine was never awaited”. Co się stało?</summary>

Funkcja async została wywołana bez `await`. Powstał obiekt, ale praca się nie zaczęła.
</details>

<details><summary>2. Trzy zadania z <code>time.sleep(1)</code> w <code>gather</code>. Ile to potrwa?</summary>

Ok. 3 sekundy. `time.sleep` blokuje jedyny wątek, więc nikt inny nie może ruszyć.
</details>

> 📓 Z pamięci: `gather`, semafor, limit czasu i po jednym zdaniu, po co każdy.

## 🎬 Film i źródła

<div data-yt="ftmdDlwMwwQ" data-title="Intro to async Python | Writing a Web Crawler" data-author="mCoding" data-min="14" data-watch="Do 6:00: świetne wyjaśnienie na przykładzie prania i ciasta, potem brakujący await i gather. Dalej autor pisze robota sieciowego, to już dla chętnych."></div>

<div data-yt="Qb9s3UiMSTA" data-title="Asyncio in Python - Full Tutorial" data-author="Tech With Tim" data-min="25" data-watch="Tylko fragment od ok. 21:30 do 23:30: blokady i semafor."></div>

- [Python: asyncio](https://docs.python.org/3/library/asyncio-task.html)
- [Python: semafor](https://docs.python.org/3/library/asyncio-sync.html#asyncio.Semaphore)
