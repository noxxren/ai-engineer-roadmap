---
id: ag-tools
created: 2026-12-16
minutes: 35
---
## Po co?

Dwóch agentów, ten sam model. Jeden trafia za pierwszym razem, drugi błądzi przez osiem kroków. Różnica: drugi ma narzędzie `query(params)` z opisem „wykonuje zapytanie”.

Dla modelu opis narzędzia jest **jedyną dokumentacją**. Nie zajrzy do kodu i nie zapyta kolegi.

**Cel lekcji:** po poprawie opisu mierzysz mniej błędnych wywołań.

## Rozgrzewka

Komponent ma propsy `data`, `flag` i `opts`. Ile razy zajrzysz do środka, zanim go użyjesz?

<details><summary>Odpowiedź</summary>

Za każdym razem. Z propsami `listings`, `showSold` i `sortBy` wystarczą same nazwy. Agent ma tak samo, tylko do środka nie zajrzy nigdy.
</details>

## Ta sama funkcja, dwa opisy

```picker Porównaj
[["Przed", "<div class='cell bad'><b><code>query(q, t, n)</code></b>„Wykonuje zapytanie.”</div><p class='note'>O co pytać? Czym jest <code>t</code>? Co wraca? Model zgaduje i płacisz za każdą próbę.</p>"],
["Po", "<div class='cell ok'><b><code>search_listings(query, max_price_pln, limit)</code></b>„Szuka OPUBLIKOWANYCH ofert po tytule. Podaj jedno słowo, np. «hełm». Nie zna ofert sprzedanych. Szczegóły pobierzesz przez get_listing.”</div><p class='note'>Co robi, jak pytać, czego nie umie i co dalej.</p>"]]
```

Pięć pytań, na które odpowiada dobry opis:
1. Co robi?
2. **Kiedy** go użyć, a kiedy innego?
3. Jaki format mają argumenty? Daj przykład.
4. Co wraca, gdy nic nie ma?
5. Czego nie potrafi?

> 📓 Przepisz pięć pytań. Odpowiedz na nie dla jednej funkcji ze swojego projektu.

## Błąd, który pomaga

Dla człowieka błąd kończy sprawę. Dla agenta to **instrukcja na następny krok**.

| Zły komunikat | Dobry komunikat |
|---|---|
| `KeyError: 'find'` | „Nie ma narzędzia find. Dostępne: search, get_listing.” |
| `500` | „Baza chwilowo nie odpowiada. Nie ponawiaj, powiedz o tym użytkownikowi.” |
| `[]` | „Brak ofert dla «miecze». Spróbuj pojedynczego słowa: miecz.” |
| `invalid date` | „Data ma mieć format RRRR-MM-DD, dostałem «jutro».” |

Nie odsyłaj pełnego śladu stosu: zajmuje kontekst i zdradza wnętrze systemu.

## Mało, ale na poziomie zadania

```flow Trzy wywołania czy jedno?
pl list_categories | krok 1
pl list_listings | krok 2
pl filter_price | krok 3
bad Trzy okazje do błędu | i trzy wyniki w kontekście
```

```flow Jedno narzędzie na całe zadanie
glr search_listings | kategoria, cena, słowo
ok Jeden krok | jeden krótki wynik
```

Nie przepisuj swojego REST API jeden do jednego. API jest dla programu, który zna kolejność. Narzędzie jest dla kogoś, kto ma **cel**.

```quiz Dobry projekt?
{"options": ["Dobry", "Zły"], "questions": [
["`search_listings` i `find_listings` z podobnym opisem.", 1, "Model wybierze losowo. Połącz je albo wyraźnie rozdziel."],
["Parametr `sort` z listą dozwolonych wartości.", 0, "Schemat pilnuje, a model widzi opcje."],
["Jedno narzędzie `do(action, payload)` do wszystkiego.", 1, "Ukrywa schemat, uprawnienia i logi w jednym worku."],
["Wynik z `id`, tytułem, ceną i liczbą wszystkich trafień.", 0, "Krótko, a agent wie, czy szukać dalej."]
]}
```

## Wynik też kosztuje

Każdy zwrócony znak zostaje w kontekście do końca pracy i jest wysyłany w **każdym** kolejnym kroku.

- Zwróć 10 wyników i liczbę wszystkich.
- Tylko pola potrzebne do decyzji. Pełny opis dopiero w `get_listing`.
- Przycięty tekst oznacz: „pokazano 500 z 3200 znaków”.
- Czytelna nazwa obok identyfikatora, np. `kategoria: Kowalstwo`, a nie sam UUID.

## Odczyt osobno, zapis osobno

```flow Dwa rodzaje narzędzi
ok Odczyt | działa od razu
, wait Zapis odwracalny | dziennik i limit
, bad Nieodwracalne | zgoda człowieka
```

Rozdzielenie pozwala dać agentowi **sam odczyt**. Przy narzędziu `manage_listing(action)` jest to niemożliwe bez dodatkowego kodu.

Zapis powinien znosić powtórkę. Agent może ponowić wywołanie, gdy nie zobaczy odpowiedzi.

## Zmierz poprawkę

```flow Opis narzędzia też ma testy
in 15 zadań | z oczekiwanym wynikiem
pl Opis A | policz kroki i błędy
pl Opis B | te same zadania
ok Porównanie | i czytanie przebiegów
```

Liczysz: czy zadanie się udało, ile było wywołań, ile z nich błędnych, ile tokenów. Przeczytaj też, **co** model wpisywał w argumenty. Powtarzająca się pomyłka to brak w opisie.

## 🎭 GearLoot

<div class="gl">

### Trzy narzędzia na start

| Narzędzie | Zwraca | Nie umie |
|---|---|---|
| `search_listings` | do 10 ofert: id, tytuł, cena | sprzedanych ofert |
| `get_listing` | opis, tagi, link | danych kontaktowych |
| `search_rules` | punkty regulaminu z id | interpretacji prawnej |

### Czego nie dodaję

| Pomysł | Dlaczego nie |
|---|---|
| Wysłanie wiadomości do sprzedawcy | Agent przygotuje szkic, wysyła człowiek. |
| Dowolne zapytanie SQL | Omija filtr publikacji i uprawnienia. |
| Komplet endpointów API | Za duży wybór i nadmiar danych. |

</div>

## Ćwiczenie: popraw i zmierz

1. Napisz 15 zadań dla swojego agenta, np. „najtańszy hełm”, „czy macie coś z wikingów?”.
2. Uruchom z celowo słabym opisem: krótkie nazwy, bez przykładu.
3. Popraw opis i komunikaty błędów. **Kodu funkcji nie zmieniaj.**
4. Porównaj sukcesy, wywołania, błędy i tokeny.

**Gotowe, gdy:**
- masz tabelę przed i po,
- znasz najczęstszą pomyłkę w argumentach i jej przyczynę,
- żaden komunikat błędu nie zawiera śladu stosu,
- dziesięciokrotnie większa baza nie powiększa wyniku narzędzia.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Narzędzia projektuję pod zadanie, a nie jako kopię API. Opis mówi, kiedy użyć i czego funkcja nie umie, a błąd podpowiada następny krok. Odczyt oddzielam od zapisu, więc mogę dać agentowi sam odczyt. Poprawki opisu mierzę na stałych zadaniach”.

Powiedz „mierzę” po ćwiczeniu.

</div>

<details><summary>Masz 60 narzędzi. Co robisz?</summary>

Łączę te, które zawsze idą razem, usuwam nieużywane i dzielę zestaw według zadań. Niektóre API pozwalają też dociągać narzędzia dopiero wtedy, gdy są potrzebne.
</details>

<details><summary>Kto pisze opisy narzędzi?</summary>

Ten, kto zna funkcję, ale poprawia je na podstawie przebiegów. To część promptu, więc przechodzi ten sam przegląd.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Opis:** co, kiedy, format, pusto, czego nie.
- **Błąd** mówi, co zrobić dalej.
- **Narzędzie = zadanie**, nie endpoint.
- **Wynik krótki**, bo wraca w każdym kroku.
- **Odczyt i zapis** osobno.
</details>

## 🎬 Film i źródła

Nie znalazłem krótkiego filmu lepszego niż artykuł poniżej. Przeczytaj go po ćwiczeniu.

- [Anthropic: Writing Tools for Agents](https://www.anthropic.com/engineering/writing-tools-for-agents)

**Dalej:** „Kontekst i pamięć”.
