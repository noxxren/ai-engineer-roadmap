---
id: rag-hybrid
created: 2026-12-16
minutes: 45
---
## Po co?

Wektory znajdą pałasz po haśle „miecz”, ale `KX-2047` i `KX-2074` ledwo odróżniają. Wyszukiwanie po słowach odwrotnie: numer trafi, synonimu nie zna.

**Hybryda** łączy oba. Brzmi jak oczywista poprawa, ale w tej lekcji zobaczysz pomiar, w którym **nie pomogła**.

**Cel lekcji:** tabela trzech metod na Twoich pytaniach i decyzja oparta na wyniku.

## Rozgrzewka

Szukasz zdjęcia z wakacji. Raz pamiętasz nazwę pliku, raz tylko, że było na nim morze. Czy jedna metoda obsłuży oba przypadki?

<details><summary>Odpowiedź</summary>

Nie. Nazwa wymaga dokładnego dopasowania, a „morze” znaczenia. Użytkownik nie powie Ci, którego rodzaju jest jego pytanie.
</details>

## Dwie metody naraz

```flow Dwie listy, jeden wynik
in Pytanie | „hełm KX-2074”
pl Słowa | kto ma te znaki?
+ pl Wektory | kto ma ten temat?
wait Łączenie rankingów | RRF
ok Wynik | jedna lista
```

| | Słowa | Wektory |
|---|---|---|
| Numery i nazwy | ✓ | słabo |
| Synonimy | ✗ | ✓ |
| Literówki | zależy od metody | różnie |
| Wyjaśnialność | widać, które słowo pasuje | trudna |

> 📓 Dopisz po dwa pytania z GearLoot, które wygra każda z metod.

## Polska odmiana psuje słowa

PostgreSQL ma wbudowane wyszukiwanie pełnotekstowe, ale **bez polskiego słownika** w standardzie. Konfiguracja `simple` porównuje całe słowa, więc „reklamacji” i „reklamacje” to dla niej co innego.

```picker Trzy sposoby na słowa
[["Pełnotekstowe simple", "<div class='cell bad'><b>6 z 15 pytań w trójce</b></div><p class='note'>Odmiana wyklucza większość trafień. Dla angielskiego byłoby znacznie lepiej, bo tam słownik jest wbudowany.</p>"],
["Trigramy (pg_trgm)", "<div class='cell ok'><b>13 z 15</b></div><p class='note'>Dzieli słowo na trójki liter: rek, ekl, kla… Odmiana i literówki mniej przeszkadzają. Rozszerzenie jest w standardowym PostgreSQL.</p>"],
["Polski słownik", "<div class='cell wait'><b>Nie testowałem</b></div><p class='note'>Da się doinstalować, np. Ispell dla polskiego. Więcej konfiguracji i plików w obrazie bazy.</p>"]]
```

```sql Trigramy w zapytaniu
CREATE EXTENSION pg_trgm;
SELECT id FROM chunks
ORDER BY word_similarity('jak długo trwa reklamacja', body) DESC
LIMIT 10;
```

To powód, dla którego gotowe poradniki z angielskimi przykładami trzeba sprawdzać na polskich danych.

## Łączenie rankingów: RRF

Wynik słów i podobieństwo wektorów mają inne skale. Nie dodawaj ich. Użyj **miejsca na liście**.

```python Reciprocal Rank Fusion
def rrf(*rankings: list[str], k: int = 60) -> list[str]:
    score: dict[str, float] = {}
    for ranking in rankings:
        for place, doc in enumerate(ranking, start=1):
            score[doc] = score.get(doc, 0) + 1 / (k + place)
    return sorted(score, key=score.get, reverse=True)

print(rrf(["A", "B", "C"], ["C", "A", "D"]))
```

<details><summary>Wynik</summary>

```text
['A', 'C', 'B', 'D']
```

A było 1. i 2., C było 3. i 1. Kto jest wysoko na **obu** listach, wygrywa.
</details>

## Pomiar

15 pytań, 18 punktów regulaminu. Liczba pytań, dla których właściwy punkt znalazł się wysoko:

| Metoda | Pierwsze miejsce | W trójce |
|---|---|---|
| Pełnotekstowe `simple` | 5 | 6 |
| Trigramy | 10 | 13 |
| **Wektory** | 11 | 14 |
| Pełnotekstowe + wektory | **8** | 13 |
| Trigramy + wektory | 11 | 14 |
| Wektory + reranker | **13** | **15** |

**Dwie lekcje z tej tabeli:**

1. Słaba metoda **ciągnie w dół** dobrą. Dołożenie `simple` pogorszyło pierwsze miejsce z 11 na 8.
2. Hybryda z trigramami nic nie dała, bo te pytania nie zawierają numerów ani nazw. Na ofertach z kodami modeli wynik może być inny.

Zbiór jest mały, więc to wskazówka, a nie dowód. Wartość ma sama metoda: **zmierz, zanim dodasz**.

## Reranker

```flow Najpierw szeroko, potem dokładnie
in Pytanie | do 50 kandydatów
pl Wektory | szybkie, ocena osobno
in Reranker | czyta pytanie i tekst razem
ok Najlepsze 5 | do modelu
```

Embedding liczy wektor dokumentu, **nie znając pytania**. Reranker czyta oba teksty jednocześnie, więc ocenia dokładniej, ale nie da się tego policzyć z góry.

W teście użyłem wielojęzycznego modelu o wadze 1,1 GB. Dziesięciu kandydatów zajmowało ok. 0,14 s na zwykłym procesorze. Duży zysk, realna cena.

```quiz Dodać ten element?
{"options": ["Warto", "Nie teraz"], "questions": [
["Hybryda, bo użytkownicy wpisują kody produktów.", 0, "Konkretna potrzeba, przy której wektory są niepewne."],
["Reranker, choć właściwy fragment nie trafia nawet do 50 kandydatów.", 1, "Reranker tylko układa to, co dostał. Popraw wyszukanie."],
["Reranker, bo właściwy fragment jest zwykle siódmy, a model dostaje pięć.", 0, "Dokładnie ten problem rozwiązuje."],
["Trzy metody naraz, bo tak jest w poradniku.", 1, "Każda to koszt, czas i kod. Najpierw pomiar."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Problem do rozwiązania

Publiczna lista zwraca najwyżej 50 najnowszych ofert i nie przyjmuje zapytania tekstowego. Starszej oferty kupujący po prostu nie znajdzie.

### Kolejność wdrażania

```flow Każdy krok z pomiarem
ok Trigramy | działa dziś, zero AI
in Wektory | synonimy i opisy
pl Hybryda | jeśli wygra na pytaniach
wait Reranker | tylko gdy potrzebny
```

Pierwszy krok **nie wymaga AI ani nowego obrazu bazy**, a już rozwiązuje główny problem. Zaproponowanie go na rozmowie pokazuje rozsądek.

### Odrzucone na start

| Opcja | Dlaczego nie |
|---|---|
| Elasticsearch | Osobna, pamięciożerna usługa na serwerze z 2 GB. |
| Lokalny reranker | Ponad 1 GB modelu. Ewentualnie przez API. |
| Od razu wektory | Nie wiadomo, o ile są lepsze, bez prostego punktu odniesienia. |

</div>

## Ćwiczenie: tabela trzech metod

1. Weź swoje 30 ofert i 20 zapytań. Co najmniej 5 z numerem lub nazwą własną, 5 z synonimem.
2. Zmierz: trigramy, wektory, hybryda. Pierwsze miejsce i trójka.
3. Pokaż wynik osobno dla numerów i synonimów.
4. Wypisz pytania, które hybryda **zepsuła**.

**Gotowe, gdy:**
- decyzja wynika z tabeli, nawet jeśli brzmi „hybryda zbędna”,
- umiesz na kartce policzyć RRF dla dwóch krótkich list,
- wyjaśniasz, dlaczego nie dodajesz surowych wyników.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Zaczynam od prostego wyszukiwania i mierzę, co daje każdy kolejny element. W małym teście po polsku wbudowane wyszukiwanie pełnotekstowe było słabe przez odmianę słów i pogorszyło hybrydę. Trigramy poradziły sobie dużo lepiej, a największy skok dał reranker. Dlatego nie dodaję hybrydy z automatu”.

Powiedz to po powtórzeniu pomiaru na swoich danych.

</div>

<details><summary>Czym różni się reranker od embeddingu?</summary>

Embedding ocenia teksty osobno i da się go policzyć wcześniej. Reranker czyta parę pytanie i tekst razem: dokładniej, ale wolniej, więc tylko dla kilkudziesięciu kandydatów.
</details>

<details><summary>Co to jest BM25?</summary>

Popularny sposób oceniania dopasowania słów: rzadkie słowo waży więcej, a długi dokument nie ma przewagi. PostgreSQL w standardzie używa innej funkcji, `ts_rank`.
</details>

<details><summary>Dlaczego RRF, a nie średnia wyników?</summary>

Wyniki mają różne skale i rozkłady. Miejsce na liście jest porównywalne zawsze.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Słowa:** numery, nazwy. **Wektory:** znaczenie.
- **RRF** łączy miejsca, nie punkty.
- **Słaba metoda** psuje hybrydę.
- **Polski:** trigramy zamiast `simple`.
- **Reranker** układa, ale nie znajduje.
</details>

## 🎬 Film i źródła

<div data-yt="r0Dciuq0knU" data-title="Top 3 RAG Retrieval Strategies: Sparse, Dense, & Hybrid Explained" data-author="IBM Technology" data-min="8" data-watch="Całość. Sparse to słowa, dense to wektory."></div>

- [PostgreSQL: pg_trgm](https://www.postgresql.org/docs/16/pgtrgm.html)
- [Anthropic: Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)

**Dalej:** „Odpowiedź ze źródłami”.
