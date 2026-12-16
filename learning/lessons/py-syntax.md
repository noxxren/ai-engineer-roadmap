---
id: py-syntax
created: 2026-12-16
minutes: 40
widget: true
---
## Po co?

Agent napisze Ci kod w Pythonie. Na rozmowie poproszą jednak: „pogrupuj te oferty według statusu” i będą patrzeć, jak myślisz.

**Cel lekcji:** czytasz i piszesz prosty kod na listach i słownikach bez pomocy. Dane z API modeli to prawie zawsze listy słowników.

## Rozgrzewka

Co wypisze ten kod w JavaScript?

```js Co wypisze?
const offers = [{ status: 'draft' }, { status: 'published' }]
console.log(offers.filter((o) => o.status === 'draft').length)
if ([]) console.log('pusta tablica jest prawdą')
```

<details><summary>Odpowiedź</summary>

`1` i `pusta tablica jest prawdą`. Zapamiętaj to drugie, bo **w Pythonie jest odwrotnie**: pusta lista to fałsz.
</details>

## Most z frontendu

| JavaScript | Python |
|---|---|
| `const x = 1` | `x = 1` |
| `null`, `true`, `false` | `None`, `True`, `False` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `a === b` | `a == b` |
| `arr.length` | `len(arr)` |
| `arr.push(x)` | `arr.append(x)` |
| `obj.title` | `offer["title"]` |
| `obj.tags ?? []` | `offer.get("tags", [])` |

`.get("tags", [])` działa tylko, gdy klucza **nie ma**. Gdy wartością jest `None`, dostaniesz `None`. Bliżej `??` jest `offer.get("tags") or []`.

Blok wyznaczają dwukropek i **wcięcie**, a nie klamry.

**Gdzie analogia się kończy:** `==` w Pythonie porównuje zawartość, więc `[1, 2] == [1, 2]` to `True`. Tożsamość obiektu sprawdza `is`, używane głównie jako `is None`.

## Cztery kolekcje

<figure>
<div class="scroll">
<svg viewBox="0 0 720 300" role="img" aria-label="Lista, słownik, zbiór i krotka: do czego służą i jak się je zapisuje">
<rect class="in" x="10" y="10" width="340" height="130"/><text class="b" x="30" y="40">list</text><text class="m" x="30" y="68">["larp", "hełm"]</text><text x="30" y="98">Kolejność i powtórki</text><text class="s" x="30" y="122">jak tablica w JS</text>
<rect class="ok" x="370" y="10" width="340" height="130"/><text class="b" x="390" y="40">dict</text><text class="m" x="390" y="68">{"title": "Hełm", "price": 350}</text><text x="390" y="98">Klucz prowadzi do wartości</text><text class="s" x="390" y="122">jak obiekt, ale klucze w cudzysłowie</text>
<rect class="wait" x="10" y="160" width="340" height="130"/><text class="b" x="30" y="190">set</text><text class="m" x="30" y="218">{"draft", "published"}</text><text x="30" y="248">Bez powtórek i bez kolejności</text><text class="s" x="30" y="272">jak new Set()</text>
<rect class="pl" x="370" y="160" width="340" height="130"/><text class="b" x="390" y="190">tuple</text><text class="m" x="390" y="218">("Hełm", 350)</text><text x="390" y="248">Stały zestaw, nie do zmiany</text><text class="s" x="390" y="272">dobry na kilka wartości z funkcji</text>
</svg>
</div>
<figcaption>Pusty słownik to {}, a pusty zbiór to set().</figcaption>
</figure>

> 📓 Narysuj cztery pudełka i dopisz po jednym przykładzie z GearLoot.

## Lista ofert

Zapisz jako `src/moderator/offers.py` i uruchom przez `uv run python src/moderator/offers.py`. Nie masz jeszcze projektu? Zobacz lekcję „Środowisko: uv i pyproject”.

```python Dane i pętla
offers = [
    {"title": "Miecz LARP", "status": "published", "price": 120},
    {"title": "Tunika", "status": "draft", "price": 80},
    {"title": "Hełm", "status": "published", "price": 350},
    {"title": "Tarcza", "status": "suspended", "price": 200},
]

print(offers[0]["title"], offers[-1]["title"])
print([o["title"] for o in offers[1:3]])

for i, offer in enumerate(offers, start=1):
    print(i, offer["title"])
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
Miecz LARP Tarcza
['Tunika', 'Hełm']
1 Miecz LARP
2 Tunika
3 Hełm
4 Tarcza
```

- `offers[-1]` to ostatni element.
- `offers[1:3]` to wycinek: od 1 włącznie do 3 **bez** trójki, jak `slice(1, 3)`.
</details>

## Comprehension zamiast map i filter

Czytaj od środka: **skąd** biorę, **które** zostawiam, **co** z nich robię.

<div class="widget" id="comp"></div>

Gdy warunek robi się długi, wróć do zwykłej pętli. Czytelność jest ważniejsza niż jedna linia.

## Brakujący klucz

```python Dwa sposoby odczytu
offer = {"title": "Miecz LARP"}

print(offer.get("tags", []))
print(offer["tags"])
```

<details><summary>Wynik i wyjaśnienie</summary>

Pierwsza linia wypisze `[]`, druga zakończy program błędem `KeyError: 'tags'`.

W JavaScript wynikiem byłoby `undefined`. Python krzyczy od razu i to dobrze. Używaj `["klucz"]`, gdy pole musi być, a `.get()`, gdy może go nie być.
</details>

**Puste wartości są fałszem:** `[]`, `{}`, `""`, `0` i `None`. Dlatego `if tags:` znaczy „jeśli są jakieś tagi”.

## Pułapka: domyślna lista

To klasyk z rozmów. Zgadnij, co wypisze druga linia.

```python Podchwytliwa funkcja
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag("larp"))
print(add_tag("cosplay"))
```

<details><summary>Wynik i wyjaśnienie</summary>

```text
['larp']
['larp', 'cosplay']
```

Wartość domyślna powstaje **raz**, przy definicji funkcji. Oba wywołania dopisują do tej samej listy. W JavaScript powstałaby za każdym razem nowa.

Poprawnie: `tags=None`, a w środku `tags = [] if tags is None else tags`.
</details>

<figure>
<div class="scroll">
<svg viewBox="0 0 720 170" role="img" aria-label="Dwa wywołania funkcji wskazują na tę samą domyślną listę">
<defs><marker id="s1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah x" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="pl" x="10" y="15" width="230" height="55"/><text class="m" x="125" y="48" text-anchor="middle">add_tag("larp")</text>
<rect class="pl" x="10" y="100" width="230" height="55"/><text class="m" x="125" y="133" text-anchor="middle">add_tag("cosplay")</text>
<rect class="bad" x="400" y="50" width="310" height="70"/><text class="b" x="555" y="80" text-anchor="middle">Jedna lista w pamięci</text><text class="m" x="555" y="104" text-anchor="middle">["larp", "cosplay"]</text>
<path class="ln x" d="M242 42L396 75" marker-end="url(#s1)"/><path class="ln x" d="M242 128L396 98" marker-end="url(#s1)"/>
</svg>
</div>
<figcaption>Ta sama zasada co przy referencjach w Javie: dwie strzałki, jeden obiekt.</figcaption>
</figure>

## Ćwiczenie: raport ofert

Utwórz plik `offers.json` z co najmniej 8 ofertami w trzech statusach. W `offers.py` napisz funkcje:

1. `load_offers(path)`: wczytuje listę z pliku.
2. `count_by_status(offers)`: zwraca np. `{"published": 4, "draft": 3}`.
3. `titles_under(offers, price)`: tytuły tańszych niż podana cena.

**Gotowe, gdy:**
- funkcje działają też dla pustej listy,
- jedna oferta nie ma pola `price`, a Ty umiesz uzasadnić, co wtedy robi kod,
- `count_by_status` to Twoja **własna pętla**, bez gotowego narzędzia.

<details><summary>Podpowiedź 1: plik</summary>

`json.load` czyta z otwartego pliku. Otwórz go przez `with open(path, encoding="utf-8") as f:`. Bez `encoding` polskie litery na Windowsie mogą się popsuć.
</details>

<details><summary>Podpowiedź 2: liczenie</summary>

Zacznij od pustego słownika. W pętli potrzebujesz dotychczasowej liczby dla statusu albo zera, jeśli go jeszcze nie było. Która metoda słownika to robi?
</details>

## 🎭 GearLoot

<div class="gl">

### Dlaczego ten temat nie ma maski

Składni nie wdraża się w aplikacji. To narzędzie, dzięki któremu ocenisz kod napisany przez agenta.

### Gdzie ją wykorzystasz

Zbiór testowy dla moderatora AI będzie listą słowników: oferta i poprawny werdykt. Funkcja licząca werdykty wygląda prawie tak samo jak `count_by_status`.

</div>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**Na zadaniu na żywo mów na głos:** „Biorę listę, zakładam pusty słownik i dla każdej oferty zwiększam licznik jej statusu. Złożoność liniowa. Na koniec sprawdzam pustą listę”.

</div>

<details><summary>Czym różni się list od tuple?</summary>

Listę można zmieniać, krotki nie. Krotka nadaje się na stały zestaw wartości i może być kluczem słownika, jeśli jej elementy też są niezmienne.
</details>

<details><summary>Kiedy set zamiast list?</summary>

Gdy liczy się obecność elementu, a nie kolejność. Sprawdzenie `x in zbiór` jest szybkie niezależnie od rozmiaru, a w liście trzeba przejść po elementach.
</details>

<details><summary>Co jest złego w <code>def f(x=[])</code>?</summary>

Lista powstaje raz i jest wspólna dla wszystkich wywołań. Używam `None` i tworzę listę w środku.
</details>

## Sprawdź się i zapisz

<details><summary>1. <code>a = [1, 2]; b = a; b.append(3)</code>. Co jest w <code>a</code>?</summary>

`[1, 2, 3]`. Obie nazwy wskazują tę samą listę. Kopię robi `a.copy()`.
</details>

<details><summary>2. Czy <code>if "0":</code> się wykona?</summary>

Tak. Fałszem jest tylko pusty tekst.
</details>

> 📓 Z pamięci: wzór comprehension, lista wartości fałszywych i pułapka domyślnej listy.

## 🎬 Film i źródła

<div data-yt="p-U-iPKaVFo" data-title="Python Comprehensions - List, Set, & Dictionary Comprehensions" data-author="Logic Lambda" data-min="9" data-watch="Całość. Od pętli do comprehension dla list, zbiorów i słowników, a na końcu o tym, kiedy przestają być czytelne."></div>

- [Python: struktury danych](https://docs.python.org/3/tutorial/datastructures.html)
- [Python: więcej o funkcjach](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values)

Filmu „Python dla programistów JavaScript” nie polecam żadnego: ten, który sprawdziłem, był chaotyczny. Lepsza jest tabela z karty „Most z frontendu”.
