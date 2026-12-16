---
id: py-classes
created: 2026-12-16
minutes: 35
widget: true
---
## Po co?

Model czasem nie odpowiada, odpowiada bzdurą albo odmawia. Trzy różne awarie i trzy różne reakcje. Bez porządku w błędach kończysz z jednym `except` na wszystko i nie wiesz, co się stało.

**Cel lekcji:** czytelne funkcje, proste klasy na dane i własne wyjątki.

## Rozgrzewka z Javy

Przypomnij sobie `Visit` z ćwiczeń: pola, konstruktor i walidacja. Ile linii zajmuje klasa z dwoma polami, konstruktorem, `equals` i `toString`?

<details><summary>Odpowiedź</summary>

Około 20 albo jedna, jeśli użyjesz `record`. W Pythonie najbliżej `record` jest `@dataclass(frozen=True)`. Zwykłe `@dataclass` pozwala zmieniać pola.
</details>

## Most z Javy i TypeScriptu

| Znasz | W Pythonie |
|---|---|
| konstruktor | `__init__` |
| `this` | `self`, zapisywane jawnie |
| `new Offer(…)` | `Offer(…)` |
| `record Offer(…)` w Javie | `@dataclass(frozen=True)` |
| `{ timeout = 30 } = {}` w JS | argument nazwany `timeout=30` |
| `...rest` | `*args`, `**kwargs` |
| `throw`, `catch` | `raise`, `except` |

**Gdzie analogia się kończy:** nie ma `private`. Podkreślenie na początku nazwy (`_cache`) to umowa: „nie ruszaj z zewnątrz”.

## Argumenty nazwane

Gwiazdka wymusza podanie nazwy. `call("glm", 5)` nic nie mówi, a `timeout=5` tak.

```python Funkcja z gwiazdką
def call(model, *, timeout=30, retries=2):
    return f"{model} {timeout} {retries}"

print(call("glm", timeout=5))
call("glm", 5)
```

<details><summary>Wynik</summary>

```text
glm 5 2
TypeError: call() takes 1 positional argument but 2 were given
```
</details>

`**kwargs` zbiera pozostałe argumenty do słownika. Spotkasz to w bibliotekach do modeli.

## Klasa i dataclass

```python Zwykła klasa
class Offer:
    def __init__(self, title, price):
        self.title = title
        self.price = price

    def label(self):
        return f"{self.title}: {self.price} zł"

print(Offer("Miecz", 120) == Offer("Miecz", 120))   # False
```

```python To samo jako dataclass
from dataclasses import dataclass, field

@dataclass
class Offer:
    title: str
    price: float
    tags: list[str] = field(default_factory=list)

    def label(self) -> str:
        return f"{self.title}: {self.price} zł"

print(Offer("Miecz LARP", 120))
print(Offer("Miecz", 120) == Offer("Miecz", 120))
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
Offer(title='Miecz LARP', price=120, tags=[])
True
```

Dataclass sama tworzy konstruktor, porównywanie i czytelny wydruk. Zapis `tags: list = []` zakończyłby się błędem `ValueError`. Python pilnuje tu pułapki z domyślną listą.
</details>

## Dataclass czy Pydantic?

<figure>
<div class="scroll">
<svg viewBox="0 0 720 220" role="img" aria-label="Dane z zewnątrz sprawdza Pydantic, wewnątrz aplikacji wystarczy dataclass">
<defs><marker id="k1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="in" x="10" y="50" width="170" height="90"/><text class="b" x="95" y="85" text-anchor="middle">Z zewnątrz</text><text class="s" x="95" y="112" text-anchor="middle">model, sieć, użytkownik</text>
<rect class="ok" x="250" y="50" width="200" height="90"/><text class="b" x="350" y="85" text-anchor="middle">Pydantic</text><text class="s" x="350" y="112" text-anchor="middle">sprawdza typy i reguły</text>
<rect class="pl" x="520" y="50" width="190" height="90"/><text class="b" x="615" y="85" text-anchor="middle">Dataclass</text><text class="s" x="615" y="112" text-anchor="middle">porządkuje zaufane dane</text>
<path class="ln" d="M182 95H246" marker-end="url(#k1)"/><path class="ln" d="M452 95H516" marker-end="url(#k1)"/>
<path class="ln dash" d="M480 20V170"/><text class="s" x="480" y="195" text-anchor="middle">granica zaufania</text>
</svg>
</div>
<figcaption>Dataclass przyjmie price="tekst" bez słowa. Nie używaj jej do danych, którym nie ufasz.</figcaption>
</figure>

> 📓 Dopisz pod każdym pudełkiem przykład z GearLoot.

## Własne wyjątki

```python Hierarchia i przyczyna
class ModerationError(Exception):
    """Wspólny przodek błędów moderacji."""

class ModelTimeout(ModerationError):
    def __init__(self, seconds):
        super().__init__(f"Model nie odpowiedział w {seconds} s")
        self.seconds = seconds

def ask():
    raise TimeoutError("read timed out")

def moderate():
    try:
        ask()
    except TimeoutError as e:
        raise ModelTimeout(30) from e

try:
    moderate()
except ModerationError as e:
    print(type(e).__name__, "|", e, "|", repr(e.__cause__))
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
ModelTimeout | Model nie odpowiedział w 30 s | TimeoutError('read timed out')
```

- Techniczny błąd zamieniasz na taki, który rozumie reszta aplikacji.
- `from e` zachowuje pierwotną przyczynę w logach.
- `except ModerationError` łapie też wszystkie jego podklasy.
</details>

## Kto złapie błąd?

<div class="widget" id="catch"></div>

`finally` wykona się zawsze, nawet po `return`. Dla plików i połączeń wygodniejsze jest `with`, które samo sprząta.

## 🎭 GearLoot

<div class="gl">

### Co już działa

Ten sam pomysł jest w `apps/server/src/lib/errors.ts`. Klasa `BusinessError` niesie kod błędu, a kontroler zamienia go na odpowiedź HTTP. Dzięki temu konflikt moderacji kończy się kodem 409, a nie ogólnym 500.

### Dlaczego ten temat nie ma maski

Klasy i wyjątki to budulec, a nie osobne wdrożenie. Użyjesz ich w serwisie moderacji: `ModelTimeout` ponawiasz, `BadResponse` kierujesz do człowieka.

</div>

## Ćwiczenie: błędy moderacji

W `src/moderator/errors.py` i `src/moderator/offer.py` napisz:

1. `ModerationError` i trzy podklasy: brak odpowiedzi, zła odpowiedź, odmowa modelu.
2. Dataclass `Offer` z metodą `from_dict(data)`, która przy braku tytułu rzuca czytelny błąd.
3. Funkcję `next_step(error)`: zwraca `"retry"` albo `"escalate"`.

**Gotowe, gdy:**
- komunikat błędu mówi, co poszło nie tak i z jaką ofertą,
- nigdzie nie ma gołego `except:`,
- uzasadniasz, którego błędu nie warto ponawiać.

<details><summary>Podpowiedź</summary>

`from_dict` tworzy obiekt, więc nie ma jeszcze `self`. Poszukaj `@classmethod`, odpowiednika statycznej metody fabrykującej z Javy. W `next_step` przyda się `isinstance`.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**20 sekund:** „Błędy dostawcy modelu zamieniam na własne wyjątki. Przekroczenie czasu ponawiam z limitem, a złą odpowiedź kieruję do człowieka. Reszta aplikacji nie wie, którego dostawcy używam”.

</div>

<details><summary>Dlaczego nie <code>except Exception</code>?</summary>

Złapie też moje własne pomyłki, np. literówkę w nazwie pola, i ukryje je jako „błąd modelu”. Szeroki `except` dopuszczam tylko na samej górze, razem z zapisem do logów.
</details>

<details><summary>Dataclass czy Pydantic?</summary>

Pydantic na granicy, bo sprawdza dane. Dataclass w środku, gdy dane są już sprawdzone i chcę prostego pojemnika bez zależności.
</details>

## Sprawdź się i zapisz

<details><summary>1. Co to jest <code>self</code>?</summary>

Obiekt, na którym wywołano metodę. Jak `this`, tylko widoczny jako pierwszy parametr.
</details>

<details><summary>2. <code>except ModerationError</code> stoi przed <code>except ModelTimeout</code>. Co jest nie tak?</summary>

Drugi nigdy się nie wykona. Python bierze pierwszy pasujący, więc bardziej szczegółowe wpisujesz wyżej.
</details>

> 📓 Narysuj drzewko wyjątków i przy każdym dopisz reakcję.

## 🎬 Film i źródła

<div data-yt="vBH6GRJ1REM" data-title="Python dataclasses will save you HOURS, also featuring attrs" data-author="mCoding" data-min="9" data-watch="Do ok. 7:00: ile kodu oszczędza dataclass i skąd default_factory. Reszta jest o bibliotece attrs, możesz pominąć."></div>

- [Python: dataclasses](https://docs.python.org/3/library/dataclasses.html)
- [Python: błędy i wyjątki](https://docs.python.org/3/tutorial/errors.html)

**Dalej:** „Type hints i Pydantic”, czyli druga strona granicy zaufania.
