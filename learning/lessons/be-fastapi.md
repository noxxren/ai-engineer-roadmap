---
id: be-fastapi
created: 2026-12-16
minutes: 40
---
## Po co?

Moderator GearLoot działa w n8n. Chcesz go przenieść do kodu, który ma testy i historię zmian. Potrzebujesz więc małego serwera w Pythonie, a w ogłoszeniach AI najczęściej zobaczysz **FastAPI**.

**Cel lekcji:** serwis z `POST /moderate` i `GET /health`, z testami.

## Rozgrzewka

W Hono piszesz `schema.safeParse(await c.req.json())` i sam zwracasz 400. Gdzie można by zapisać schemat, żeby nie powtarzać tego w każdej funkcji?

<details><summary>Odpowiedź</summary>

W typie parametru. FastAPI czyta type hints, sprawdza dane przez Pydantic i samo odsyła 422.
</details>

## Most z frontendu

| Hono / TypeScript | FastAPI |
|---|---|
| `app.post('/moderate', handler)` | `@app.post("/moderate")` |
| `schema.safeParse(body)` | typ parametru: `item: Listing` |
| middleware z `c.set('user')` | `Depends(...)` |
| `return c.json(x, 200)` | `return x` |
| osobny plik z typami API | OpenAPI z automatu pod `/docs` |

**Gdzie analogia się kończy:** middleware działa na całą grupę ścieżek, a `Depends` deklaruje potrzeby jednej funkcji, jak `inject()` w komponencie.

## Cały serwis

```python main.py
from typing import Annotated, Literal
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Moderator")

class Listing(BaseModel):
    title: str = Field(min_length=3, max_length=80)
    price: int = Field(gt=0)

class Result(BaseModel):
    verdict: Literal["approve", "reject", "escalate"]

def require_key(x_api_key: Annotated[str | None, Header()] = None) -> str:
    if x_api_key != "tajny":                  # na razie; patrz „Konfiguracja”
        raise HTTPException(401, "Brak lub zły klucz")
    return "ai-moderator"

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

@app.post("/moderate")
def moderate(item: Listing, actor: Annotated[str, Depends(require_key)]) -> Result:
    return Result(verdict="escalate")
```

Uruchomienie w projekcie uv:

```powershell Serwer deweloperski
uv add "fastapi[standard]"
uv run fastapi dev main.py
```

Otwórz `http://127.0.0.1:8000/docs`. To dokumentacja z formularzem do wysyłania żądań.

> 📓 Zapisz, co zastępuje `safeParse`, a co middleware.

## Co robi za Ciebie framework

```flow Od żądania do Twojej funkcji
in Żądanie | JSON i nagłówki
pl Depends | klucz, baza, klient modelu
pl Pydantic | body pasuje do Listing?
glr Twoja funkcja | gotowe, sprawdzone dane
ok Pydantic | odpowiedź pasuje do Result?
```

| Wysłane | Odpowiedź |
|---|---|
| poprawna oferta i klucz | 200 `{"verdict":"escalate"}` |
| cena `-5` | 422, `greater_than`, pole `price` |
| brak ceny | 422, `missing`, pole `price` |
| brak klucza | 401 |

<details><summary>Pełna treść błędu 422</summary>

```text
{"detail":[{"type":"greater_than","loc":["body","price"],
"msg":"Input should be greater than 0","input":-5,"ctx":{"gt":0}}]}
```

Wyniki z FastAPI 0.168 i Pydantic 2.14.
</details>

## Zależności: `Depends`

Zależność to funkcja, której wynik dostaje Twój endpoint. Zastosowania: sprawdzenie klucza, połączenie z bazą, klient modelu.

Największy zysk widać w testach: **podmieniasz zależność bez ruszania kodu**.

```python test_main.py
from fastapi.testclient import TestClient
from main import app, require_key

client = TestClient(app)

def test_zly_klucz():
    res = client.post("/moderate", json={"title": "Miecz", "price": 120})
    assert res.status_code == 401

def test_zla_cena():
    app.dependency_overrides[require_key] = lambda: "test"
    res = client.post("/moderate", json={"title": "Miecz", "price": -1})
    app.dependency_overrides.clear()
    assert res.status_code == 422
```

<details><summary>Wynik</summary>

```text
..                                                                       [100%]
2 passed in 0.39s
```
</details>

Tak samo podmienisz klienta modelu na atrapę. Test nie potrzebuje wtedy klucza, sieci ani pieniędzy.

## `def` czy `async def`?

```picker Wybierz sytuację
[["async def + await", "<div class='cell ok'><b>Dobrze przy wywołaniach modelu</b>Czekając na odpowiedź, serwer obsługuje innych.</div><p class='note'>Wymaga biblioteki, która ma wersję asynchroniczną.</p>"],
["zwykłe def", "<div class='cell ok'><b>Bezpieczny wybór domyślny</b>FastAPI uruchamia funkcję w osobnym wątku.</div><p class='note'>Dobre dla bibliotek bez <code>await</code>.</p>"],
["async def + time.sleep", "<div class='cell bad'><b>Blokuje cały proces</b>Jedno powolne żądanie wstrzymuje wszystkie pozostałe.</div><p class='note'>To samo robi synchroniczny klient modelu w funkcji <code>async</code>. Częsty błąd w kodzie od agenta.</p>"]]
```

## Konfiguracja

Klucza nie wpisujesz w kod. Czyta go `pydantic-settings`, a brak zmiennej zatrzymuje start programu, zamiast ujawnić się przy pierwszym żądaniu.

```python config.py
from pydantic import SecretStr
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    actor_key: SecretStr          # zmienna ACTOR_KEY
    glm_model: str = "glm-5.3-flash"

settings = Settings()             # tu program się zatrzyma, gdy brakuje ACTOR_KEY
```

`SecretStr` pokazuje w logach gwiazdki zamiast wartości.

## 🎭 GearLoot

<div class="gl">

### Dziś

Reguły, wywołanie modelu i parser są w workflow n8n. To działa, ale kod z węzłów leży w JSON-ie, więc trudno go testować i przeglądać.

### Docelowo

```flow Osobny serwis obok obecnego API
glr API GearLoot | kolejka i werdykt
pl Serwis FastAPI | prompt, walidacja, ponowienia
in GLM | ocena
glr API GearLoot | zapisuje decyzję
```

### Dlaczego tak

| Opcja | Ocena |
|---|---|
| **Serwis w Pythonie** | Wybrana. Biblioteki do AI i ewaluacji są głównie w Pythonie, a Ty uczysz się go na swoim przypadku. |
| Moduł w istniejącym Hono | Uczciwa alternatywa: mniej części do utrzymania. Na samą moderację wystarczy. |
| Zostać przy n8n | Dobre na sprawdzenie pomysłu. Brakuje testów i przeglądu zmian. |

Na rozmowie powiedz wprost, że część powodu to nauka. Architektonicznie Hono też by wystarczyło.

</div>

## Ćwiczenie: serwis moderatora

W `exercises/moderator` dodaj serwis w pliku `src/moderator/main.py`:

1. `GET /health` i `POST /moderate`.
2. Model wejścia z polami kolejki: `title`, `description`, `tags`.
3. Klucz z konfiguracji, porównany przez `hmac.compare_digest`.
4. Ocena jako zależność. Na razie atrapa: słowo „amunicja” daje `escalate`, reszta `approve`.

**Gotowe, gdy:**
- testy obejmują 200, 401 i 422,
- test podmienia ocenę przez `dependency_overrides`,
- bez zmiennej z kluczem serwis się nie uruchamia.

<details><summary>Podpowiedź</summary>

Zwróć z zależności **funkcję** oceniającą, a nie gotowy wynik. Wtedy test podstawi własną.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Moderację przenoszę z n8n do małego serwisu w FastAPI. Wejście i wyjście opisuję modelami Pydantic, a klienta modelu wstrzykuję przez `Depends`, więc w testach podstawiam atrapę. Na produkcji liczy się też to, że nic nie blokuje pętli zdarzeń”.

Mów „przenoszę” dopiero, gdy zaczniesz. Wcześniej: „zaplanowałem”.

</div>

<details><summary>Dlaczego FastAPI, a nie Flask albo Django?</summary>

FastAPI ma walidację, asynchroniczność i OpenAPI w standardzie. Django wybrałbym, gdybym potrzebował panelu administracyjnego i ORM-a. Dla serwisu z dwoma endpointami to za dużo.
</details>

<details><summary>Co się stanie, gdy w <code>async def</code> zawołasz wolną funkcję synchroniczną?</summary>

Zablokuje pętlę zdarzeń, więc stanie cały proces. Używam klienta asynchronicznego albo zwykłego `def`.
</details>

## Sprawdź się

<details><summary>1. Po co typ odpowiedzi, skoro sam ją tworzysz?</summary>

FastAPI sprawdza wynik, wycina pola spoza modelu i opisuje odpowiedź w OpenAPI. Chroni to np. przed wysłaniem hasza hasła.
</details>

<details><summary>2. Zły klucz i złe dane naraz. Który błąd wróci?</summary>

401. W sprawdzonym przykładzie zależność rzuciła wyjątek, zanim FastAPI zgłosiło błędy body.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Typ parametru** to walidacja wejścia, **typ zwracany** to walidacja wyjścia.
- **Depends:** funkcja daje Ci to, czego potrzebujesz. W teście ją podmieniasz.
- **422:** dane nie pasują do modelu.
- **async def** tylko z `await`. Inaczej zwykłe `def`.
</details>

## 🎬 Film i źródła

<div data-yt="iWS9ogMPOI0" data-title="Python FastAPI Tutorial: Build a REST API in 15 Minutes" data-author="pixegami" data-min="15" data-watch="Całość jako szybki przegląd. Instalację zastąp poleceniami uv z tej lekcji, a starszy zapis parametrów formą Annotated."></div>

- [FastAPI: tutorial](https://fastapi.tiangolo.com/tutorial/)
- [FastAPI: async](https://fastapi.tiangolo.com/async/)
- [FastAPI: testy z podmianą zależności](https://fastapi.tiangolo.com/advanced/testing-dependencies/)

**Dalej:** „SQL: zapytania i indeksy”.
