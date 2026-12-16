---
id: ev-judge
created: 2026-12-16
minutes: 35
---
## Po co?

Werdykt `reject` sprawdzisz przez `==`. A powód? „Oferta narusza zasady” i „Opis nie mówi, czy ostrze jest tępe. Dopisz to” to dwa różne teksty. Tylko drugi pomaga sprzedawcy.

Tekstu nie porównasz znak po znaku. Może go ocenić **drugi model**, o ile najpierw sprawdzisz sędziego.

**Cel lekcji:** wiesz, jak często sędzia zgadza się z Tobą, osobno dla dobrych i złych tekstów.

## Rozgrzewka

Dajesz dwóm osobom tekst do oceny w skali 1–5. Jedna daje 3, druga 4. Czy się nie zgadzają?

<details><summary>Odpowiedź</summary>

Nie wiadomo. Nikt nie ustalił, czym różni się 3 od 4. Pytanie „czy sprzedawca wie, co poprawić?” ma odpowiedź tak lub nie i da się o nią spierać.
</details>

## Kiedy sędzia, a kiedy kod

```quiz Kto ma to sprawdzić?
{"options": ["Kod", "Sędzia"], "questions": [
["Czy powód ma najwyżej 1000 znaków?", 0, "`len()` jest darmowe i nieomylne."],
["Czy sprzedawca zrozumie, co poprawić?", 1, "Wymaga zrozumienia tekstu."],
["Czy odpowiedź jest poprawnym JSON-em?", 0, "Parser."],
["Czy powód zgadza się z podaną zasadą?", 1, "Porównanie znaczeń."],
["Czy podany numer zasady istnieje?", 0, "Sprawdzenie na liście."]
]}
```

Sędziego bierz **na końcu**: kosztuje, trwa i sam się myli.

## Dobre zadanie dla sędziego

```picker Porównaj polecenia
[["Słabe", "<div class='cell bad'><b>„Oceń jakość powodu w skali 1–10.”</b></div><p class='note'>Co to jest jakość? Dlaczego 7, a nie 6? Z takiego wyniku nie wynika żadna poprawka.</p>"],
["Dobre", "<div class='cell ok'><b>„Czy z tekstu wynika, co konkretnie sprzedawca ma zmienić? Najpierw uzasadnij jednym zdaniem, potem odpowiedz: tak albo nie.”</b></div><p class='note'>Jedno pytanie, dwie odpowiedzi, uzasadnienie do sprawdzenia.</p>"]]
```

Zasady:
1. **Jedno kryterium na wywołanie.** „Zrozumiały i uprzejmy” to dwa pytania.
2. **Tak lub nie.** Skala udaje dokładność, której nie ma.
3. **Uzasadnienie.** Szybko zobaczysz, gdzie sędzia źle zrozumiał kryterium.
4. **Przykłady z Twoją oceną**, po jednym na „tak” i „nie”.

> 📓 Zapisz jedno własne kryterium z przykładem na „tak” i na „nie”.

## Sprawdź sędziego

Najpierw oceniasz teksty samodzielnie, potem porównujesz. I tu czeka pułapka:

```python Zgodność ogółem kłamie
human = [1] * 16 + [0] * 4                    # 1 = dobry powód
judge = [1] * 16 + [1, 1, 1, 0]

pairs = list(zip(human, judge))
agree = sum(h == j for h, j in pairs) / len(pairs)
bad = [j for h, j in pairs if h == 0]
print(f"{agree:.0%}", bad.count(0), "z", len(bad))
```

<details><summary>Wynik</summary>

```text
85% 1 z 4
```
</details>

**85% zgodności**, a sędzia przepuścił trzy z czterech złych powodów. Prawie zawsze mówi „tak”, a dobrych tekstów jest po prostu więcej.

```flow Podawaj dwie liczby
ok Dobre teksty | sędzia uznał 16 z 16
, bad Złe teksty | sędzia wykrył 1 z 4
```

To recall z lekcji „Metryki: precision i recall”, liczony osobno dla obu klas.

## Znane słabości

| Słabość | Objaw | Co pomaga |
|---|---|---|
| Lubi długie teksty | Dłuższy wygrywa bez powodu | Kryterium o treści, nie o wrażeniu |
| Kolejność | Przy porównaniu A i B woli pierwszy | Zamień kolejność i zapytaj drugi raz |
| Uprzejmość | Prawie nigdy nie mówi „nie” | Przykłady złych tekstów |
| Ta sama rodzina | Nie widzi błędu, który sam by popełnił | Ocena człowieka, inny model |

Ostatni punkt to **skorelowane błędy**. Dwa podobne modele zgadzają się ze sobą także wtedy, gdy oba się mylą. Zgodność modeli nie jest dowodem.

## Całość w praktyce

```flow Od Twojej oceny do automatu
wait Ty | oceniasz ok. 50 tekstów
in Sędzia | te same teksty
pl Porównanie | osobno dobre i złe
pl Poprawki | kryterium i przykłady
ok Automat | z próbką dla człowieka
```

Po zmianie modelu sędziego albo kryterium sprawdzasz zgodność od nowa.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Sędzia ocenia powód odrzucenia. Dwa osobne pytania:

1. Czy sprzedawca wie, co zmienić?
2. Czy powód wynika z zasady, na którą się powołuje?

### Dlaczego właśnie powód

Odrzucona oferta wraca do szkicu razem z tym tekstem. Jeśli jest niejasny, sprzedawca zgadnie albo odejdzie. Prompt wymaga konkretnego powodu tylko przy dwóch zasadach: etykiecie w tytule i niezgodnej kategorii.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Sędzia zatwierdza na żywo | Drugi omylny krok przed sprzedawcą. Najpierw pomiar poza produkcją. |
| Porównanie z wzorcowym tekstem | Dwa dobre powody mogą nie mieć wspólnych słów. |
| Ocena każdego powodu ręcznie | Dokładna, ale nie przy każdej zmianie promptu. |

</div>

## Ćwiczenie: sędzia pod kontrolą

1. Zbierz 40 powodów odrzucenia. Połowa ma być słaba, także taka, którą celowo pogorszysz.
2. Oceń je samodzielnie: tak lub nie, z jednym zdaniem.
3. Napisz sędziego ze schematem `{why, ok}`.
4. Policz zgodność osobno dla dobrych i złych. Popraw kryterium i powtórz.

**Gotowe, gdy:**
- podajesz dwie liczby zamiast jednej,
- przeczytałeś lub przeczytałaś każdą niezgodność i wiesz, kto miał rację,
- umiesz powiedzieć, czego sędzia nie wykryje,
- 10 powodów odłożonych na koniec daje podobny wynik.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Co się da, sprawdzam kodem. Do oceny tekstu używam modelu jako sędziego, ale z jednym kryterium i odpowiedzią tak lub nie. Najpierw porównuję go z własną oceną, osobno dla dobrych i złych przykładów, bo ogólna zgodność potrafi ukryć, że sędzia nie wykrywa błędów”.

</div>

<details><summary>Kto ocenia sędziego?</summary>

Człowiek, który zna temat, na próbce. Powtarzam to po każdej zmianie i co jakiś czas na świeżych danych.
</details>

<details><summary>Czy sędzia musi być większym modelem?</summary>

Nie musi. Liczy się zmierzona zgodność ze mną. Często wygrywa jasne kryterium na tańszym modelu.
</details>

<details><summary>Dlaczego nie skala 1–5?</summary>

Nie wiadomo, co znaczy 3, a średnia 3,7 nie mówi, co poprawić. Odsetek „tak” w konkretnym kryterium mówi.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Najpierw kod**, sędzia na końcu.
- **Jedno kryterium, tak lub nie, z uzasadnieniem.**
- **Dwie liczby:** dobre uznane, złe wykryte.
- **Zgodność dwóch modeli** to nie dowód.
</details>

## 🎬 Film i źródła

<div data-yt="trfUBIDeI1Y" data-title="LLM as a Judge: Scaling AI Evaluation Strategies" data-author="IBM Technology" data-min="6" data-watch="Całość jako wstęp. Od 3:51 typowe błędy sędziego."></div>

- [Hamel Husain: LLM jako sędzia](https://hamel.dev/blog/posts/llm-judge/)

**Dalej:** „Ewaluacja w CI”.
