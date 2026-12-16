---
id: rag-emb
created: 2026-12-16
minutes: 40
---
## Po co?

Kupujący wpisuje „miecz na LARP”. Sprzedawca nazwał przedmiot „Pałasz treningowy z pianki”. Ani jednego wspólnego słowa, a to dokładnie to, czego ktoś szuka.

**Embedding** zamienia tekst na listę liczb tak, że podobne znaczenia leżą blisko siebie.

**Cel lekcji:** znajdujesz podobne oferty bez wspólnych słów i wiesz, kiedy ta metoda zawodzi.

## Rozgrzewka

Kolor zapisujesz jako `rgb(220, 20, 60)`. Skąd komputer wie, że karmazyn jest bliżej czerwieni niż błękitu?

<details><summary>Odpowiedź</summary>

Z odległości między trójkami liczb. Embedding robi to samo z tekstem, tylko liczb jest kilkaset i żadna z osobna nic nie znaczy.
</details>

## Pomysł na jednym rysunku

<figure>
<div class="scroll">
<svg viewBox="0 0 720 290" role="img" aria-label="Mapa znaczeń: zapytanie o miecz leży blisko mieczy, a daleko od ubrań">
<defs><marker id="re1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah o" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="pl" x="10" y="10" width="700" height="270"/>
<rect class="ok" x="60" y="40" width="200" height="40"/><text x="160" y="65" text-anchor="middle">Miecz stalowy, tępy</text>
<rect class="ok" x="90" y="200" width="220" height="40"/><text x="200" y="225" text-anchor="middle">Pałasz treningowy</text>
<rect class="in" x="150" y="118" width="170" height="44"/><text class="b" x="235" y="145" text-anchor="middle">„miecz na LARP”</text>
<rect class="wait" x="480" y="50" width="190" height="40"/><text x="575" y="75" text-anchor="middle">Tunika lniana</text>
<rect class="wait" x="460" y="200" width="200" height="40"/><text x="560" y="225" text-anchor="middle">Skórzany pas</text>
<path class="ln o" d="M215 116L180 84" marker-end="url(#re1)"/><path class="ln o" d="M225 164L212 196" marker-end="url(#re1)"/>
</svg>
</div>
<figcaption>Prawdziwa przestrzeń ma kilkaset wymiarów. Rysunek pokazuje tylko ideę: szukanie to znajdowanie sąsiadów.</figcaption>
</figure>

> 📓 Narysuj własną mapę z pięcioma przedmiotami. Gdzie położysz tarczę?

## Podobieństwo kosinusowe

Porównujesz **kierunek** dwóch wektorów. Wynik 1 to ten sam kierunek, okolice 0 to brak związku.

```python Porównaj teksty
from fastembed import TextEmbedding        # uv add fastembed

model = TextEmbedding("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")

def cos(a, b) -> float:
    return float(a @ b / ((a @ a) ** 0.5 * (b @ b) ** 0.5))

offers = ["Pałasz treningowy z pianki", "Hełm garnczkowy, stal",
          "Tunika lniana dla wikinga", "Skórzany pas z klamrą",
          "Miecz stalowy, tępy, do rekonstrukcji"]
vectors = list(model.embed(offers))
query = next(iter(model.embed(["miecz na LARP"])))

for score, offer in sorted(((cos(query, v), o) for v, o in zip(vectors, offers)),
                           reverse=True):
    print(f"{score:.2f} {offer}")
```

Model waży ok. 220 MB, działa na zwykłym procesorze i bez klucza. Daje 384 liczby na tekst.

| Zapytanie | Najbliższe oferty |
|---|---|
| miecz na LARP | Miecz stalowy 0,65 · **Pałasz 0,55** · Hełm 0,49 |
| strój dla wikinga | **Tunika lniana 0,68** · Hełm 0,55 |

Działa: pałasz znalazł się bez wspólnego słowa.

## Czego nie łapią

Te same oferty, ten sam model, nowe zapytania, prawdziwe wyniki:

```picker Wybierz porażkę
[["Ogólne pojęcie", "<div class='cell bad'><b>„ochrona głowy”</b>1. Skórzany pas 0,41 · 2. Pałasz 0,39</div><p class='note'>Hełm był dopiero czwarty z pięciu, z wynikiem 0,30. Mały model nie połączył opisu z przedmiotem.</p>"],
["Negacja", "<div class='cell bad'><b>„coś, co nie jest bronią”</b>1. Miecz stalowy 0,54</div><p class='note'>„Miecz jest ostry” i „Miecz nie jest ostry” mają podobieństwo <b>0,85</b>. Temat ten sam, sens odwrotny.</p>"],
["Numer", "<div class='cell bad'><b>„Hełm KX-2047” i „Hełm KX-2074”</b>podobieństwo 0,96</div><p class='note'>Dla wektora to prawie to samo. Dla kupującego dwa różne przedmioty.</p>"]]
```

Wniosek: **embeddingi łapią temat, a nie fakt**. Numery, nazwy własne i zaprzeczenia obsłuż inaczej. Stąd wyszukiwanie hybrydowe.

## Wybór modelu

| Pytanie | Dlaczego ważne |
|---|---|
| Czy zna polski? | Model angielski potrafi dawać wiarygodne bzdury |
| Ile wymiarów? | Więcej miejsca i pamięci w bazie |
| Ile tekstu przyjmuje? | Nadmiar ucina po cichu |
| Lokalny czy API? | Pamięć serwera albo koszt i wysyłka danych |
| Czy wymaga przedrostków? | Niektóre chcą `query:` i `passage:` |

**Wybór robisz na swoich pytaniach**, a nie na podstawie rankingu. Ogólny ranking nie wie, czym jest przyłbica.

Dwie zasady:
- Zapytanie i dokumenty przechodzą przez **ten sam** model.
- Zmiana modelu oznacza przeliczenie **wszystkiego**. Zapisuj nazwę modelu przy wektorze.

```quiz Embedding da radę?
{"options": ["Tak", "Nie"], "questions": [
["„coś na zimę dla rekonstruktora”, w ofercie „Wełniany płaszcz”.", 0, "Bliskość znaczeń. Sprawdź jednak na swoim modelu."],
["Oferty tańsze niż 200 zł.", 1, "To filtr w SQL. Liczby w tekście nie mają porządku."],
["Zamówienie o numerze 10293.", 1, "Dokładne dopasowanie, zwykły indeks."],
["Znalezienie podobnych ofert na stronie produktu.", 0, "Porównujesz ofertę z ofertami. Świetne zastosowanie."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

```flow Kiedy liczyć wektor
glr Oferta zatwierdzona | po moderacji
in Model | tytuł, opis, tagi
ok Baza | wektor, model, data
pl Edycja | policz ponownie
```

### Co włożyć do tekstu

Tytuł, opis, rzemiosła i tagi. Ceny i miasta nie: to filtry. Sprawdź pomiarem, czy długi opis pomaga, czy rozmywa tytuł.

### Lokalnie czy przez API

| Opcja | Ocena |
|---|---|
| **API dostawcy** | Na VPS z 2 GB rozsądny start. Opisy ofert i tak są publiczne. |
| Model lokalny | Bez kosztu i wysyłki, ale zabiera pamięć bazie. Zmierz ją, zanim zdecydujesz. |

Liczenie rób w tle. Awaria modelu nie może zablokować publikacji oferty.

</div>

## Ćwiczenie: podobne oferty

1. Przygotuj 30 zmyślonych ofert i 15 zapytań. Przy każdym zapisz, co powinno się znaleźć.
2. Policz, ile razy właściwa oferta jest w pierwszej trójce.
3. Porównaj: sam tytuł oraz tytuł z opisem.
4. Dopisz trzy zapytania, które na pewno zawiodą.

**Gotowe, gdy:**
- co najmniej jedno trafienie nie ma wspólnego słowa z zapytaniem,
- masz dwie liczby do porównania, a nie wrażenie,
- przy każdej porażce umiesz wskazać przyczynę: temat, negacja czy numer.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Embedding zamienia tekst na wektor, a podobne znaczenia leżą blisko. Pozwala znaleźć pałasz po zapytaniu o miecz. Sprawdziłem też, gdzie zawodzi: dwa różne numery modelu miały podobieństwo 0,96, a zaprzeczenie 0,85. Dlatego do numerów i cen używam zwykłego wyszukiwania i filtrów”.

To pomiar z tej lekcji. Na rozmowie podaj własny.

</div>

<details><summary>Jaki próg podobieństwa przyjmiesz?</summary>

Nie ma uniwersalnego. Wartości zależą od modelu i tekstów. Wybieram go na pytaniach z odpowiedzią i bez odpowiedzi.
</details>

<details><summary>Embedding a LLM: jaka różnica?</summary>

Model embeddingów zwraca wektor i nic nie pisze. Jest mały, szybki i tani. LLM generuje tekst.
</details>

<details><summary>Czy z wektora da się odtworzyć tekst?</summary>

Częściowo tak, więc wektor danych poufnych też traktuję jak dane poufne.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Embedding:** tekst → wektor. Blisko = podobny temat.
- **Zawodzi:** numery, negacja, dokładne nazwy.
- **Ten sam model** dla pytań i dokumentów.
- **Nowy model** = wszystko od nowa.
- Cena i miasto to **filtry**.
</details>

## 🎬 Film i źródła

<div data-yt="OATCgQtNX2o" data-title="Text embeddings & semantic search" data-author="Hugging Face" data-min="4" data-watch="Całość. Krótki pokaz od tekstu do wyszukiwania."></div>

- [Sentence Transformers](https://www.sbert.net/)
- [FastEmbed](https://qdrant.github.io/fastembed/)

**Dalej:** „Przygotowanie i podział danych”.
