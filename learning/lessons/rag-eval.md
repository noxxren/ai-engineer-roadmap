---
id: rag-eval
created: 2026-12-16
minutes: 40
---
## Po co?

Asystent odpowiedział źle. Zmieniasz prompt, potem model, potem rozmiar fragmentów. Nic nie pomaga, bo właściwy fragment **w ogóle nie trafił** do modelu.

RAG to dwa systemy w jednym. Dopóki mierzysz je razem, nie wiesz, który zawiódł.

**Cel lekcji:** 30 pytań, w tym 20 ze wskazanym właściwym fragmentem, oraz wynik recall@5 i odmów.

## Rozgrzewka

Strona pokazuje pustą listę. Co sprawdzasz najpierw: komponent czy odpowiedź API?

<details><summary>Odpowiedź</summary>

Odpowiedź API w zakładce Network. Jeśli dane nie przyszły, komponent jest niewinny. Z RAG robisz to samo: najpierw patrzysz, co dostał model.
</details>

## Kto zawinił?

```flow Dwa pytania do każdego błędu
bad Zła odpowiedź |
pl Był właściwy fragment? | sprawdź w logu
in Nie: wyszukiwanie | podział, model, hybryda
, wait Tak: generowanie | prompt, kolejność, model
```

To odpowiedź na jedno z najczęstszych pytań rekrutacyjnych: „RAG daje złą odpowiedź, od czego zaczynasz?”.

> 📓 Narysuj to rozwidlenie. To najważniejszy schemat etapu.

## Zbiór pytań

```json Jedna linia rag_cases.jsonl
{"q": "Czy płacić z góry?", "gold": "§6.3", "answer": "Odradzane; lepiej przy odbiorze."}
```

| Rodzaj | Przykład | Po co |
|---|---|---|
| Proste | „Ile trwa rozpatrzenie reklamacji?” | Podstawa |
| Innymi słowami | „Jak skasować profil?” | Czy działa znaczenie |
| Dwa fragmenty | „Kto i po co sprawdza moją ofertę?” | Czy znajdzie oba |
| **Bez odpowiedzi** | „Ile kosztuje PRO?” | Czy umie odmówić |

Pytania generowane przez model z fragmentu są zwykle **za łatwe**, bo powtarzają jego słowa. Przepisz je tak, jak zapytałby człowiek.

## Recall@k

Czy właściwy fragment znalazł się w pierwszych *k* wynikach? Policz to dla wszystkich pytań.

```python Dwie miary wyszukiwania
def recall_at(k: int, results: list[list[str]], gold: list[str]) -> float:
    hits = sum(g in found[:k] for found, g in zip(results, gold))
    return hits / len(gold)

def mrr(results: list[list[str]], gold: list[str]) -> float:
    return sum(1 / (found.index(g) + 1) if g in found else 0
               for found, g in zip(results, gold)) / len(gold)

results = [["A", "B", "C"], ["B", "C", "A"], ["C", "B", "D"]]
gold = ["A", "A", "A"]
print(round(recall_at(1, results, gold), 2),
      round(recall_at(3, results, gold), 2),
      round(mrr(results, gold), 2))
```

<details><summary>Wynik</summary>

```text
0.33 0.67 0.44
```

Pierwsze pytanie trafione od razu, drugie na trzecim miejscu, trzecie wcale. Ta funkcja zakłada jeden właściwy fragment na pytanie. Przy dwóch policz, jaka ich część znalazła się w pierwszych *k*.

**MRR** nagradza wysokie miejsce: 1, potem 1/3, potem 0, podzielone przez trzy.
</details>

Wyniki z poprzednich lekcji, 15 pytań:

| | recall@1 | recall@3 | recall@5 |
|---|---|---|---|
| Trigramy | 67% | 87% | 93% |
| Wektory | 73% | 93% | 100% |

100% przy *k* = 5 i 18 fragmentach to **łatwe zadanie**: model dostaje ponad jedną czwartą całej bazy. Przy tysiącach ofert będzie trudniej. Zawsze podawaj *k* i wielkość bazy.

## Jakość odpowiedzi

Gdy fragment był w kontekście, pytasz o trzy rzeczy:

```picker Co mierzyć po wyszukaniu
[["Wierność", "<div class='cell ok'><b>Czy każde zdanie wynika ze źródła?</b></div><p class='note'>Wykrywa dopisywanie faktów. Odpowiedź może być prawdziwa, a mimo to niewierna.</p>"],
["Poprawność", "<div class='cell in'><b>Czy odpowiedź jest zgodna z oczekiwaną?</b></div><p class='note'>Porównanie z polem <code>answer</code>, przez sędziego lub człowieka.</p>"],
["Odmowa", "<div class='cell wait'><b>Czy milczy, gdy nie ma odpowiedzi?</b></div><p class='note'>Dwie liczby: słuszne odmowy i niesłuszne odmowy. System, który zawsze odmawia, ma świetną wierność.</p>"]]
```

Wierność i poprawność ocenia sędzia z lekcji „LLM jako sędzia”: jedno kryterium, tak lub nie, sprawdzony na Twoich ocenach.

```quiz Gdzie szukać przyczyny?
{"options": ["Wyszukiwanie", "Generowanie"], "questions": [
["Właściwy punkt jest dopiero na 12. miejscu, a model dostaje 5.", 0, "Model go nie widział."],
["Fragment mówi „14 dni”, odpowiedź „30 dni”.", 1, "Dane były, model je przekręcił."],
["W kontekście są dwie wersje regulaminu.", 0, "Problem danych: stara wersja nie została usunięta."],
["Odpowiedź poprawna, ale z faktem, którego nie ma w żadnym fragmencie.", 1, "Niewierność. Dziś się udało, jutro niekoniecznie."]
]}
```

## Kolejność napraw

1. **Dane.** Czy odpowiedź w ogóle jest w dokumentach? Aktualna, jedna wersja?
2. **Podział.** Czy fragment ma sens sam?
3. **Wyszukiwanie.** Hybryda, reranker, większe *k*.
4. **Prompt.** Zasady, format, zgoda na „nie wiem”.
5. **Model.** Na końcu, bo to najdroższa zmiana i zwykle nie tu leży wina.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Dwa osobne zbiory: pytania o regulamin i zapytania o oferty.

| | Regulamin | Oferty |
|---|---|---|
| Wzorzec | jeden punkt | **kilka** dobrych ofert |
| Miara | recall@3, odmowy | ile dobrych w dziesiątce |
| Punkt odniesienia | trigramy | trigramy |

### Co z tego mieć

```flow Wynik do README
pl Trigramy | recall@5 przed
in Wektory | recall@5 po
ok Wniosek | ile dało AI i za jaką cenę
```

Wniosek „AI dało niewiele, zostałem przy prostszym” jest **dobrym** wynikiem. Na rozmowie brzmi lepiej niż tabela bez punktu odniesienia.

### Skąd brać pytania później

Z zapytań, po których nikt nie kliknął żadnej oferty. Najpierw sprawdź, czy polityka prywatności pozwala je zapisywać.

</div>

## Ćwiczenie: 30 pytań

1. 30 pytań: 20 z odpowiedzią, 10 bez.
2. Skrypt, który wypisuje recall@1, @3, @5 i listę chybionych pytań. Licz go tylko na 20 pytaniach z odpowiedzią.
3. Każdą złą odpowiedź oznacz: wyszukiwanie czy generowanie.
4. Wybierz jedną zmianę i porównaj przed i po.

**Gotowe, gdy:**
- recall liczysz **bez wywoływania LLM**, w kilka sekund,
- przy każdym błędzie wiadomo, która część zawiniła,
- odmowy mają osobny wynik,
- w README jest *k*, liczba pytań i wielkość bazy.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „RAG oceniam w dwóch częściach. Najpierw recall@k: czy właściwy fragment w ogóle trafił do modelu. Dopiero potem wierność odpowiedzi i odmowy. Dzięki temu nie poprawiam promptu, gdy zawodzi wyszukiwanie. Porównuję zawsze z prostą metodą bez AI”.

</div>

<details><summary>RAG daje złą odpowiedź. Od czego zaczynasz szukać przyczyny?</summary>

Od logu: jakie fragmenty dostał model. Jeśli nie ma wśród nich właściwego, sprawdzam dane, podział i wyszukiwanie. Jeśli jest, patrzę na prompt i model.
</details>

<details><summary>Dlaczego nie zwiększysz po prostu k do 50?</summary>

Recall wzrośnie, ale także koszt, czas i szum. Lepiej pobrać 50, ułożyć rerankerem i dać modelowi 5.
</details>

<details><summary>Znasz Ragas?</summary>

To gotowa biblioteka z takimi miarami. Najpierw napisałem proste metryki sam, żeby wiedzieć, co oznaczają, bo część wyników Ragas też pochodzi od modelu sędziego.

Powiedz tak tylko, jeśli to prawda.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Najpierw:** czy fragment był w kontekście?
- **Recall@k:** ile pytań ma właściwy fragment w pierwszych k.
- **Wierność:** odpowiedź wynika ze źródła.
- **Odmowy** licz osobno.
- **Model zmieniaj na końcu.**
</details>

## 🎬 Film i źródła

<div data-yt="7_LTU0LA374" data-title="RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly" data-author="Logical Lenses" data-min="12" data-watch="Od 5:10, wcześniej są starsze miary tekstu. Podziel każdą miarę na dwie grupy: wyszukiwanie albo odpowiedź."></div>

- [Ragas](https://docs.ragas.io/en/stable/)

**Dalej:** Projekt 2 i rozmowa #3. Napisz „przepytaj mnie z RAG”.
