---
id: ev-errors
created: 2026-12-16
minutes: 35
---
## Po co?

Wynik: 82%. Co teraz poprawić? Liczba nie odpowie. Trzeba otworzyć błędne przypadki i je **przeczytać**.

Wygląda to na nudną pracę, a zwykle daje więcej niż zmiana modelu.

**Cel lekcji:** trzy najczęstsze typy błędów oraz wynik przed poprawką i po niej.

## Rozgrzewka

Aplikacja rzuca 200 błędów dziennie. Naprawiasz je po kolei, od najnowszego?

<details><summary>Odpowiedź</summary>

Nie. Grupujesz je: może 150 ma jedną przyczynę. Z błędami modelu robisz to samo, tylko grupy musisz nazwać samodzielnie.
</details>

## Pętla

```flow Od liczby do poprawki
in Błędne przypadki | wszystkie albo 30–50
wait Notatka | jedno zdanie: co poszło źle
pl Grupy | nazwij i policz
pl Jedna zmiana | w największej grupie
ok Cały zbiór | przed i po
```

**Najpierw notatki, potem kategorie.** Gdy zaczniesz od gotowej listy kategorii, zobaczysz tylko to, czego się spodziewasz.

> 📓 Przepisz pięć kroków. Przy drugim dopisz: „nie oceniam, opisuję”.

## Jak wygląda dobra notatka

| Przypadek | Słaba notatka | Dobra notatka |
|---|---|---|
| Topór piankowy odrzucony | „zły werdykt” | „uznał słowo «bojowy» w tytule za dowód, że ostry” |
| Maska zatwierdzona jako rekonstrukcja | „pomylił się” | „nie zestawił tagu «druk 3D» z kategorią” |
| Sztylet zatwierdzony | „za łagodny” | „nie zauważył, że brak informacji o ostrzu” |

Dobra notatka mówi, **co model przeoczył lub źle zrozumiał**. Z niej widać poprawkę.

## Policz i wybierz

Przykład, dane zmyślone:

```flow 18 błędów w czterech grupach
bad Słowo zamiast kontekstu | 9
+ wait Brak danych uznany za zgodę | 5
+ pl Tag kontra kategoria | 3
+ pl Inne | 1
```

Zaczynasz od największej grupy, chyba że mniejsza jest **groźniejsza**. Pięć zatwierdzonych bez sprawdzenia ostrza może być pilniejsze niż dziewięć zbędnych odrzuceń.

## Gdzie leży przyczyna?

Nie każdy błąd naprawia się promptem.

```picker Znajdź właściwą warstwę
[["Dane", "<div class='cell in'><b>Model nie dostał informacji</b>Np. kategoria nie trafiła do zapytania.</div><p class='note'>Dodaj pole. Żaden prompt nie zastąpi brakujących danych.</p>"],
["Zasada", "<div class='cell wait'><b>Człowiek też nie wiedziałby, co zrobić</b></div><p class='note'>Doprecyzuj zasadę, potem zbiór i prompt.</p>"],
["Prompt", "<div class='cell pl'><b>Zasada jest jasna, model ją pomija</b></div><p class='note'>Przykład, kolejność, granica z dwóch stron.</p>"],
["Kod", "<div class='cell ok'><b>Da się sprawdzić bez modelu</b>Np. „DRAFT” w tytule.</div><p class='note'>Prosty <code>if</code> jest tańszy i nigdy się nie waha.</p>"],
["Model", "<div class='cell bad'><b>Wszystko inne zawiodło</b>Np. nie widzi szczegółu na zdjęciu.</div><p class='note'>Dopiero tu sprawdzaj większy model.</p>"],
["Zbiór", "<div class='cell glr'><b>To odpowiedź w zbiorze jest błędna</b></div><p class='note'>Częstsze, niż się wydaje. Popraw ją jawnie, z powodem w commicie.</p>"]]
```

## Jedna zmiana naraz

Trzy poprawki jednocześnie dały +6 punktów. Która pomogła? Może jedna dała +10, a druga zabrała 4. Nie wiadomo.

Porównuj **przypadki, a nie tylko wynik**:

| | Było źle | Było dobrze |
|---|---|---|
| **Jest dobrze** | 7 naprawionych ✓ | bez zmian |
| **Jest źle** | bez zmian | **2 zepsute ⚠** |

Wynik „+5” brzmi dobrze. Dwa zepsute przypadki trzeba jednak przeczytać, zanim się ucieszysz.

```quiz Co zrobisz dalej?
{"options": ["Słuszne", "Błąd"], "questions": [
["Wynik wzrósł o 1 przypadek, więc wdrażam.", 1, "To może być przypadek. Powtórz pomiar i przeczytaj zmiany."],
["Dopisuję do promptu treść przypadku, który nie przeszedł.", 1, "Uczysz na pamięć. Dopisz zasadę albo inny, podobny przykład."],
["Po udanej poprawce uruchamiam odłożony zbiór.", 0, "Sprawdzasz, czy poprawka działa też na nieznanych ofertach."],
["Nową pomyłkę z produkcji dodaję do zbioru.", 0, "Zbiór rośnie tam, gdzie system naprawdę zawodzi."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Najlepsza historia na rozmowę

```flow Historia w pięciu zdaniach
bad Problem | jaki błąd i ile razy
wait Odkrycie | co pokazało czytanie
pl Zmiana | jedna, konkretna
ok Wynik | przed i po, w przypadkach
pl Koszt | co się pogorszyło
```

To pokazuje myślenie inżynierskie lepiej niż lista technologii.

### Ślady, które już masz

Poprzednie poprawki też wzięły się z obserwacji. Komentarze w kodzie mówią, że eskalowana oferta wracała do modelu co 10 minut bez końca, dopóki nie dodano przerwy 24 godzin. Model bywał też zbyt kreatywny w nazwach pól, więc powstał parser.

### Czego brakuje

Surowej odpowiedzi modelu przy każdym werdykcie. Dziś zostaje powód, a pełna odpowiedź tylko przy błędnym formacie. Bez niej trudniej czytać pomyłki.

</div>

## Ćwiczenie: jedna pełna pętla

1. Weź wszystkie błędy ze zbioru roboczego. Do każdego jedno zdanie.
2. Pogrupuj i policz.
3. Dla trzech największych grup wskaż warstwę: dane, zasada, prompt, kod, model, zbiór.
4. Zrób **jedną** zmianę i zmierz ponownie.

**Gotowe, gdy:**
- masz tabelę naprawionych i zepsutych przypadków,
- co najmniej jedną grupę naprawiasz poza promptem,
- wynik na odłożonym zbiorze też się poprawił albo umiesz powiedzieć, dlaczego nie,
- opowiadasz to w pięciu zdaniach.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Po pomiarze czytam błędy jeden po drugim i grupuję je. Dopiero wtedy wybieram warstwę: dane, zasada, prompt, kod albo model. Zmieniam jedną rzecz i patrzę, które przypadki się naprawiły, a które zepsuły”.

</div>

<details><summary>Dlaczego nie zlecisz grupowania modelowi?</summary>

Później mogę, do policzenia znanych grup. Pierwsze kilkadziesiąt czytam sam, bo wtedy odkrywam, czego w ogóle nie przewidziałem.
</details>

<details><summary>Kiedy przestajesz poprawiać?</summary>

Gdy wynik mieści się w ustalonych progach albo kolejne poprawki tylko przesuwają błędy. Wtedy lepsza bywa zmiana procesu, np. więcej eskalacji w jednej kategorii.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Czytaj, notuj, grupuj, licz.** W tej kolejności.
- **Warstwy:** dane, zasada, prompt, kod, model, zbiór.
- **Jedna zmiana** na pomiar.
- Licz też **zepsute**, nie tylko naprawione.
</details>

## 🎬 Film i źródła

<div data-yt="e2i6JbU2R-s" data-title="Error Analysis: The Highest ROI Technique In AI Engineering" data-author="Hamel Husain" data-min="12" data-watch="Całość. Prawdziwy przykład firmy: od 1:58 czytanie danych, od 7:15 praca nad jednym problemem."></div>

- [Hamel Husain: Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/)

**Dalej:** „LLM jako sędzia”.
