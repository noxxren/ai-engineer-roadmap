---
id: py-types
created: 2026-12-16
minutes: 35
widget: true
---
## Po co?

Prosisz model o pole `verdict`. Dostajesz poprawny JSON, ale z polem `answer`. Program się nie wywraca, tylko idzie dalej z wartością `None`.

```python Cichy błąd
import json

raw = '{"answer": "accept", "reason": "Zwykły miecz LARP"}'
data = json.loads(raw)
print(data.get("verdict"))   # None
```

**Cel lekcji:** bramka, która przepuszcza tylko to, na co się umówiliście. W GearLoot robi to Zod, w Pythonie Pydantic.

## Rozgrzewka

Backend odsyła `{ "price": "120" }`. Co wypisze ten kod?

```ts Co wypisze ten kod?
interface Listing { price: number }

const res = await axios.get<Listing>('/api/listing/1')
console.log(res.data.price * 2)
console.log(res.data.price + 1)
```

<details><summary>Odpowiedź</summary>

`240`, a potem `1201`. Interfejs TypeScriptu znika po kompilacji, więc nikt nie sprawdza danych z sieci. To obietnica, a nie kontrola.
</details>

## Most z frontendu

| Znasz | W Pythonie |
|---|---|
| `price: number` | `price: float` (type hint) |
| `string \| null` | `str \| None` |
| `'approve' \| 'reject'` | `Literal["approve", "reject"]` |
| `z.object({ … })` | `class Verdict(BaseModel)` |
| `schema.parse(data)` | `Verdict.model_validate(data)` |
| `schema.safeParse(data)` | `try` / `except ValidationError` |

**Gdzie analogia się kończy:** w Zodzie typ powstaje ze schematu, a w Pydantic schemat z typów.

## Przygotowanie

W projekcie `exercises/moderator` z lekcji „Środowisko: uv i pyproject” dodaj bibliotekę i uruchom przykład zapisany jako `demo.py`:

```powershell Z projektem uv
uv add pydantic
uv run python demo.py
```

Nie masz jeszcze uv? Wystarczy Docker:

```powershell Bez instalacji, przez Dockera
docker run --rm -v "${PWD}:/w" -w /w python:3.13-alpine sh -c "pip install -q pydantic && python demo.py"
```

Wyniki w lekcji pochodzą z Pythona 3.13 i Pydantic 2.14.

## Type hints to podpowiedzi

**Python ich nie pilnuje.** Czytają je ludzie, edytor i narzędzia takie jak mypy. Zgadnij, co wypisze druga linia.

```python Cena razy dwa
def price_label(price: float) -> str:
    return f"{price * 2} zł"

print(price_label(120.0))
print(price_label("120"))
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
240.0 zł
120120 zł
```

`"120" * 2` powtarza tekst dwa razy. Żadnego błędu, tylko zła cena.
</details>

<figure>
<div class="scroll">
<svg viewBox="0 20 720 190" role="img" aria-label="Trzy momenty sprawdzania typów: edytor podpowiada, Python nie sprawdza, Pydantic sprawdza dane z zewnątrz">
<defs><marker id="a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="pl" x="10" y="40" width="200" height="120"/><text class="b" x="110" y="70" text-anchor="middle">1. Piszesz kod</text><text x="110" y="100" text-anchor="middle">Edytor podkreśla</text><text x="110" y="122" text-anchor="middle">zły typ</text>
<rect class="bad" x="260" y="40" width="200" height="120"/><text class="b" x="360" y="70" text-anchor="middle">2. Python uruchamia</text><text x="360" y="100" text-anchor="middle">Nikt nie sprawdza</text><text x="360" y="122" text-anchor="middle">type hints</text>
<rect class="ok" x="510" y="40" width="200" height="120"/><text class="b" x="610" y="70" text-anchor="middle">3. Wchodzą dane</text><text x="610" y="100" text-anchor="middle">Pydantic sprawdza</text><text x="610" y="122" text-anchor="middle">każde pole</text>
<path class="ln" d="M212 100H256" marker-end="url(#a1)"/><path class="ln" d="M462 100H506" marker-end="url(#a1)"/>
<text class="s" x="110" y="190" text-anchor="middle">jak TypeScript</text><text class="s" x="360" y="190" text-anchor="middle">jak JS po kompilacji z TS</text><text class="s" x="610" y="190" text-anchor="middle">jak Zod</text>
</svg>
</div>
<figcaption>Dane od modelu, użytkownika i z sieci pojawiają się dopiero w kroku 3. Edytor ich nie widzi.</figcaption>
</figure>

> 📓 Narysuj trzy kroki i dopisz, kto w każdym pilnuje typów.

## Model Pydantic

Klasa dziedziczy po `BaseModel`, a pola opisujesz typami. Dane są sprawdzane przy tworzeniu obiektu.

```python Model Listing
from pydantic import BaseModel, ValidationError

class Listing(BaseModel):
    title: str
    price: float
    tags: list[str] = []          # ma wartość domyślną, więc można pominąć

item = Listing(title="Miecz LARP", price="120")
print(item)
print(type(item.price))

try:
    Listing(title="Miecz LARP", price="sto")
except ValidationError as e:
    print(e)
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
title='Miecz LARP' price=120.0 tags=[]
<class 'float'>
1 validation error for Listing
price
  Input should be a valid number, unable to parse string as a number [type=float_parsing, input_value='sto', input_type=str]
    For further information visit https://errors.pydantic.dev/2.14/v/float_parsing
```

- `"120"` zostało **zamienione** na `120.0`. Wyłącza to tryb ścisły, `strict=True`.
- Błąd mówi, które pole jest złe, co przyszło i dlaczego.
</details>

**Pułapka z rozmów:** `| None` nie znaczy „opcjonalne”.

```python Wymagane czy opcjonalne?
from pydantic import BaseModel

class A(BaseModel):
    note: str | None              # może być None, ale trzeba podać

class B(BaseModel):
    note: str | None = None       # można pominąć
```

`A()` daje błąd `missing`, `B()` działa. W TypeScript to `note: string | null` i `note?: string | null`.

## Odpowiedź modelu przez bramkę

`model_validate_json` czyta JSON i sprawdza pola w jednym kroku. Masz więc jedno miejsce na obsługę błędu.

```python Bramka dla zgłoszeń
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Report(BaseModel):
    kind: Literal["spam", "scam", "other"]
    note: str | None = Field(default=None, max_length=20)

def check(raw: str) -> None:
    try:
        print("OK ", Report.model_validate_json(raw))
    except ValidationError as e:
        for err in e.errors():
            print("ZŁE", err["type"], err["loc"])

check('{"kind": "spam"}')
check('{"kind": "SPAM"}')
check('{"type": "spam"}')
check('spam')
```

<details><summary>Wynik</summary>

```text
OK  kind='spam' note=None
ZŁE literal_error ('kind',)
ZŁE missing ('kind',)
ZŁE json_invalid ()
```
</details>

> 📓 Tabelka „co przyszło → jaki błąd”: zła wartość, brak pola, nie-JSON.

## Wypróbuj bramkę

<div class="widget" id="gate"></div>

- **Nadmiarowe pole** przechodzi i po cichu znika. Odrzuca je `ConfigDict(extra="forbid")`.
- **Bramka sprawdza kształt, a nie prawdę.** Błędny `approve` przejdzie. Trafność mierzy ewaluacja z etapu 3.

## 🎭 GearLoot

<div class="gl">

### Co już działa

Schemat w `packages/shared/src/schemas/backoffice.ts` przepuszcza trzy werdykty.

```ts Schemat Zod
export const aiModerationVerdictSchema = z.object({
  verdict: z.enum(['approve', 'reject', 'escalate']),
  reason: z.string().trim().max(1000).optional(),
})
```

Wcześniej węzeł „Parsuj werdykt” w n8n **zgaduje**: szuka pola pod pięcioma nazwami i zamienia `accept` na `approve`.

### Co wdrożyć

Dzisiejszy parser też eskaluje odpowiedź, której nie rozumie, ale wcześniej zgaduje synonimy. Nowość: model `Verdict` w serwisie w Pythonie niczego nie zgaduje. Każde odstępstwo od umowy trafia do człowieka.

<figure>
<div class="scroll">
<svg viewBox="0 0 720 350" role="img" aria-label="Dziś parser w n8n zgaduje nazwy pól. Docelowo Pydantic przepuszcza poprawne werdykty do API, a resztę kieruje do moderatora">
<defs><marker id="b1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker><marker id="b2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah o" d="M0 0L10 5L0 10z"/></marker><marker id="b3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah x" d="M0 0L10 5L0 10z"/></marker></defs>
<text class="b" x="10" y="24">Dziś</text>
<rect class="in" x="10" y="40" width="130" height="60"/><text x="75" y="76" text-anchor="middle">GLM</text>
<rect class="wait" x="200" y="40" width="200" height="60"/><text class="b" x="300" y="65" text-anchor="middle">Parser w n8n</text><text class="s" x="300" y="86" text-anchor="middle">zgaduje nazwy pól</text>
<rect class="ok" x="460" y="40" width="250" height="60"/><text class="b" x="585" y="65" text-anchor="middle">API GearLoot</text><text class="s" x="585" y="86" text-anchor="middle">Zod sprawdza werdykt</text>
<path class="ln" d="M142 70H196" marker-end="url(#b1)"/><path class="ln" d="M402 70H456" marker-end="url(#b1)"/>
<text class="b" x="10" y="160">Docelowo</text>
<rect class="in" x="10" y="176" width="130" height="60"/><text x="75" y="212" text-anchor="middle">GLM</text>
<rect class="glr" x="200" y="176" width="200" height="60"/><text class="b" x="300" y="201" text-anchor="middle">Verdict (Pydantic)</text><text class="s" x="300" y="222" text-anchor="middle">pasuje albo nie</text>
<rect class="ok" x="460" y="176" width="250" height="60"/><text class="b" x="585" y="201" text-anchor="middle">API GearLoot</text><text class="s" x="585" y="222" text-anchor="middle">Zod zostaje jako druga kontrola</text>
<rect class="wait" x="200" y="282" width="200" height="56"/><text class="b" x="300" y="306" text-anchor="middle">Eskalacja</text><text class="s" x="300" y="326" text-anchor="middle">decyduje moderator</text>
<path class="ln" d="M142 206H196" marker-end="url(#b1)"/><path class="ln o" d="M402 206H456" marker-end="url(#b2)"/><path class="ln x" d="M300 238V278" marker-end="url(#b3)"/>
<text class="s" x="429" y="196" text-anchor="middle">tak</text><text class="s" x="314" y="263">nie pasuje</text>
</svg>
</div>
<figcaption>Dwie kontrole po dwóch stronach sieci to nie powtórka. Backend nie może ufać temu, co przysyła inny serwis.</figcaption>
</figure>

### Dlaczego tak

| Opcja | Ocena |
|---|---|
| **Ścisły model, reszta do człowieka** | Wybrana. Błąd kosztuje chwilę moderatora, a nie złą decyzję. |
| Zgadywanie synonimów | `answer: accept` może zatwierdzić ofertę, której model nie ocenił według umowy. |
| Samo `json.loads` i `if` | Przy większej liczbie pól łatwo pominąć przypadek. |
| Ponowne pytanie modelu | Na później. Kosztuje i wymaga limitu prób. |

### Przypadek do przemyślenia

Model zwraca powód dłuższy niż 1000 znaków. Parser go nie skraca, więc API odrzuci werdykt, a oferta wróci do modelu przy kolejnym przebiegu. Co powinien zrobić Twój serwis?

</div>

## Ćwiczenie: `Verdict`

W `src/moderator/verdict.py` napisz:

1. Model `Verdict` zgodny ze schematem Zod.
2. `parse_verdict(raw: str) -> Verdict`, która **nigdy nie rzuca wyjątku**. Zła odpowiedź daje `escalate` z powodem.
3. Sześć wywołań: przypadki z bramki.

**Gotowe, gdy:**
- inna nazwa pola, inna wartość i zwykły tekst dają `escalate`,
- powód wyjaśnia problem i mieści się w 1000 znaków,
- umiesz uzasadnić, co robisz z nadmiarowym polem i za długim powodem.

<details><summary>Podpowiedź 1: model</summary>

Zacznij od jednego poprawnego przykładu. `max()` znajdziesz w karcie „Odpowiedź modelu przez bramkę”, a odpowiednika `trim()` poszukaj pod hasłem `str_strip_whitespace`.
</details>

<details><summary>Podpowiedź 2: funkcja</summary>

Wyjdź od funkcji `check` z karty „Odpowiedź modelu przez bramkę”. Co zwrócić w `except`? `e.errors()` to lista, więc błędów może być kilka.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Odpowiedź modelu traktuję jak dane z obcego systemu. Opisuję ją modelem Pydantic, a w TypeScript Zodem. Jeśli nie pasuje, nie zgaduję, tylko kieruję sprawę do człowieka. W moim marketplace schemat pilnuje werdyktów moderacji na granicy API”.

</div>

<details><summary>Czym różnią się type hints od Pydantic?</summary>

Type hints opisują typy, ale Python ich nie egzekwuje. Pydantic czyta je w działającym programie i sprawdza prawdziwe dane. Potrzebuję go na granicy z siecią, modelem i użytkownikiem.
</details>

<details><summary>Model zwraca zły format w 2% przypadków. Co robisz?</summary>

Walidacja zatrzymuje te 2%, a bezpiecznym wynikiem jest eskalacja. Zapisuję surową odpowiedź i szukam przyczyny. Potem poprawiam prompt albo włączam schemat w API. Ponowienie tylko z limitem prób.
</details>

<details><summary>Skoro API gwarantuje schemat, po co walidacja?</summary>

Odpowiedź może być ucięta, model może odmówić, a ja mogę zmienić dostawcę. Część reguł jest też moja, np. powód wymagany przy odrzuceniu.
</details>

<details><summary>Czy to chroni przed halucynacją?</summary>

Nie. Sprawdza kształt, a nie prawdę. Na to mam ewaluację i eskalację.
</details>

## Sprawdź się

<details><summary>1. Pole <code>reason: str | None</code>, a w JSON go nie ma. Co się stanie?</summary>

Błąd `missing`. Pominąć można dopiero pole z wartością domyślną `= None`.
</details>

<details><summary>2. Dlaczego <code>price="120"</code> przechodzi i kiedy to przeszkadza?</summary>

Pydantic domyślnie konwertuje wartości. Przeszkadza, gdy zła postać danych ma być sygnałem błędu. Wtedy tryb ścisły.
</details>

<details><summary>3. Po co sprawdzać werdykt w serwisie i jeszcze raz w API?</summary>

To dwie granice. Serwis nie ufa modelowi, a API nie ufa serwisowi.
</details>

## 📓 Do zeszytu

Najpierw własnymi słowami, potem ściąga.

- Type hint a walidacja: kto pilnuje i kiedy.
- `str | None` a `str | None = None`.
- Schemat „docelowo” z GearLoot, z pamięci.
- Dlaczego eskalacja zamiast zgadywania.

<details><summary>Ściąga</summary>

- **Type hint:** opis typu, którego Python nie sprawdza.
- **BaseModel:** sprawdza i konwertuje dane przy tworzeniu obiektu.
- **Literal:** zamknięta lista wartości, jak `z.enum`.
- **Granica zaufania:** miejsce, gdzie wchodzą obce dane. Tam walidujesz zawsze.
- **Kształt a prawda:** walidacja łapie zły format, a nie złą decyzję.
</details>

## 🎬 Film

<div data-yt="XIdQ6gO3Anc" data-title="Pydantic Tutorial: Solving Python's Biggest Problem" data-author="pixegami" data-min="11" data-watch="Całość, najlepiej po karcie „Model Pydantic”. Film z 2023 roku pokazuje starsze nazwy. Dziś: .model_dump(), .model_dump_json(), model_validate_json() i @field_validator."></div>

<div data-yt="yj-wSRJwrrc" data-title="Pydantic is all you need" data-author="Jason Liu, AI Engineer" data-min="17" data-watch="Do 9:00: dlaczego proszenie o JSON w samym prompcie zawodzi. Też z 2023 roku, szczegóły API się zmieniły."></div>

## Źródła i następny krok

- [Pydantic: modele](https://docs.pydantic.dev/latest/concepts/models/)
- [Pydantic: tryb ścisły](https://docs.pydantic.dev/latest/concepts/strict_mode/)
- [Python: typing](https://docs.python.org/3/library/typing.html)

Do wyszukania: „parse don't validate”.

**Dalej:** napisz `verdict.py` i wklej go w rozmowie z agentem. Dostaniesz przegląd i pytania, a nie gotowca.
