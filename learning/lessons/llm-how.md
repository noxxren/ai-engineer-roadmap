---
id: llm-how
created: 2026-12-16
minutes: 35
---
## Po co?

Pytasz model o cenę miecza w Twoim sklepie. Odpowiada pewnie: „120 zł”. Nie zna Twojej bazy, a mimo to nie powiedział „nie wiem”. Dlaczego?

Kto rozumie ten mechanizm, wie też, kiedy modelowi zaufać, a kiedy potrzebuje bazy, narzędzia albo człowieka.

**Cel lekcji:** w trzy minuty tłumaczysz działanie LLM osobie nietechnicznej.

## Rozgrzewka

Dokończ: „Rycerz wyciągnął z pochwy…”. Skąd wiesz?

<details><summary>Odpowiedź</summary>

Znasz mnóstwo podobnych zdań, więc „miecz” jest bardzo prawdopodobny. Nie sprawdzasz, czy ten rycerz istniał. Model robi to samo, tylko z każdym słowem po kolei.
</details>

## Jedno zadanie w pętli

```flow Model dopisuje po jednym kawałku
in Tekst do tej pory | instrukcje i rozmowa
in Model | ocenia każdy możliwy ciąg dalszy
pl Losowanie | wybór jednego tokenu
ok Nowy tekst | i od początku
```

Pętla kończy się specjalnym tokenem końca albo limitem. Odpowiedź, która „pisze się” na ekranie, to nie efekt graficzny. Tak naprawdę powstaje.

Model **nie ma bazy faktów do przeszukania**. Wiedza jest rozproszona w miliardach liczb ustalonych podczas treningu.

> 📓 Narysuj pętlę i zaznacz, gdzie pojawia się przypadek.

## Tokeny

Model nie widzi liter ani słów, tylko **tokeny**: kawałki tekstu zamienione na numery.

```python Policz tokeny
import tiktoken                        # uv add tiktoken

enc = tiktoken.get_encoding("o200k_base")
for text in ["The sword is blunt.", "Miecz jest tępy.", "rekonstrukcja"]:
    ids = enc.encode(text)
    print(len(ids), [enc.decode([i]) for i in ids])
```

<details><summary>Wynik</summary>

```text
5 ['The', ' sword', ' is', ' blunt', '.']
7 ['M', 'ie', 'cz', ' jest', ' tę', 'py', '.']
3 ['rek', 'onstruk', 'cja']
```

To tokenizer modeli OpenAI. GLM i Claude dzielą tekst inaczej, więc do rozliczeń używaj liczb z odpowiedzi API.
</details>

Z tego wynikają trzy rzeczy:
- **Koszt** liczysz w tokenach, osobno za wejście i wyjście.
- **Polski** bywa droższy od angielskiego, bo słowa dzielą się na więcej kawałków.
- **Liczenie liter** w słowie jest dla modelu trudne, bo ich nie widzi.

## Temperatura

Model daje każdemu kandydatowi punkty. Temperatura decyduje, jak ostro faworyzować lidera.

```picker „Rycerz wyciągnął z pochwy…”
[["Temperatura 0.2", "<div class='cell ok'><b>miecz 99%, topór 1%, ser 0%</b>Prawie zawsze to samo.</div><p class='note'>Dobre do klasyfikacji i danych.</p>"],
["Temperatura 1.0", "<div class='cell wait'><b>miecz 72%, topór 27%, ser 1%</b>Więcej różnorodności.</div><p class='note'>Dobre do pomysłów i tekstów.</p>"]]
```

Punkty są wymyślone, a procenty policzone prawdziwym wzorem (softmax).

**Niska temperatura nie daje prawdy ani gwarancji powtarzalności.** Daje tylko najbardziej prawdopodobną odpowiedź, a ta też może być błędna. Najnowsze modele Claude w ogóle nie przyjmują tego parametru.

## Okno kontekstu

To wszystko, co model widzi w jednym wywołaniu: instrukcje, rozmowa, dokumenty, wyniki narzędzi i jego własna odpowiedź.

```flow Model nie pamięta poprzedniego wywołania
in System prompt | zasady
+ in Historia | wysyłasz ją ponownie
+ in Dokumenty | to, co dołączysz
bad Reszta świata | dla modelu nie istnieje
```

Większe okno nie zawsze pomaga. Płacisz za każdy token, a ważna informacja łatwiej ginie w szumie.

## Skąd halucynacje?

Trening nagradza **prawdopodobny ciąg dalszy**. Brzmienie i prawda zwykle idą w parze, ale nie zawsze. Przy rzadkich szczegółach model zna kształt odpowiedzi, a nie jej treść.

```quiz Duże ryzyko zmyślenia?
{"options": ["Małe", "Duże"], "questions": [
["Streść tekst, który właśnie wkleiłem.", 0, "Treść jest w kontekście. Nadal warto sprawdzić szczegóły."],
["Podaj numer paragrafu ustawy z pamięci.", 1, "Rzadki, dokładny szczegół. Model zna kształt „art. X ust. Y”."],
["Ile kosztuje ten miecz w moim sklepie?", 1, "Nie ma skąd tego wiedzieć. Potrzebuje narzędzia albo danych."],
["Popraw literówki w zdaniu.", 0, "Częste zadanie, a cały tekst jest przed modelem."]
]}
```

**Co pomaga:** dane w kontekście, prośba o źródło, wyraźna zgoda na „nie wiem” i sprawdzenie wyniku kodem. Niczego z tego nie zastąpi dopisek „nie zmyślaj”.

## Trening, fine-tuning, prompt, RAG

| Sposób | Co zmienia | Kiedy |
|---|---|---|
| **Prompt** | Tylko to wywołanie | Zawsze na początku |
| **RAG** | Dokłada fakty do kontekstu | Model nie zna Twoich lub świeżych danych |
| **Fine-tuning** | Wagi gotowego modelu | Stały styl lub format, masz setki przykładów, prompt już nie wystarcza |
| **Trening od zera** | Całą wiedzę modelu | Praktycznie nigdy w firmie produktowej |

Częsty błąd: „dotrenujmy model na naszych dokumentach”. Fine-tuning uczy **zachowania**. Na fakty, które się zmieniają, lepszy jest RAG.

## 🎭 GearLoot

<div class="gl">

### Co z tego wynika dla moderatora

- **Model nie pamięta poprzedniej oferty.** Każda ocena zaczyna się od zera, dlatego zasady idą w każdym wywołaniu.
- **Nie wie, czego nie ma w ofercie.** Dostaje tytuł, opis, kategorie, tagi i zdjęcia. Historii sprzedawcy nie zna.
- **Brzmi pewnie także wtedy, gdy się myli.** Stąd zasada w prompcie: w razie wątpliwości `escalate`.

### Dlaczego gotowy model, a nie własny

| Opcja | Ocena |
|---|---|
| **Gotowy model i prompt** | Wybrana. Zasady zmieniasz w minutę. |
| Fine-tuning | Brak oznaczonych przykładów, a zasady się zmieniają. |
| Lista zakazanych słów | Tania i przewidywalna, ale nie odróżni miecza LARP od ostrego. Dobra jako pierwsze sito. |

</div>

## Ćwiczenie: trzy minuty

Nagraj wyjaśnienie dla kogoś, kto nie programuje. Musi zawierać: przewidywanie, token, kontekst i zmyślanie.

**Gotowe, gdy:**
- mieścisz się w trzech minutach,
- masz własne porównanie, nie z tej lekcji,
- nie mówisz „model wie” ani „model sprawdza” bez wyjaśnienia,
- słuchacz umie powiedzieć, dlaczego model zmyśla.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „LLM przewiduje kolejny kawałek tekstu na podstawie tego, co ma w kontekście. Nie sprawdza faktów, więc brzmi pewnie także, gdy się myli. Dlatego dane podaję mu w kontekście, wynik sprawdzam kodem, a wątpliwe przypadki oddaję człowiekowi”.

</div>

<details><summary>Czy temperatura 0 usuwa halucynacje?</summary>

Nie. Zmniejsza losowość, a nie błąd. Jeśli najbardziej prawdopodobna odpowiedź jest fałszywa, dostanę ją za każdym razem.
</details>

<details><summary>RAG czy fine-tuning dla bazy wiedzy firmy?</summary>

RAG. Dokumenty się zmieniają, potrzebuję źródeł i kontroli dostępu. Fine-tuning rozważę dla stylu lub formatu, gdy prompt zawiedzie w pomiarze.
</details>

<details><summary>Model ma milion tokenów okna. Po co wybierać fragmenty?</summary>

Koszt, czas i jakość. Płacę za każdy token, a zbędny tekst rozprasza model.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Token:** kawałek tekstu, jednostka kosztu.
- **LLM:** przewiduje następny token, w pętli.
- **Kontekst:** wszystko, co model widzi teraz.
- **Halucynacja:** prawdopodobne, ale nieprawdziwe.
- **RAG** daje fakty, **fine-tuning** zachowanie.
</details>

## 🎬 Film i źródła

<div data-yt="LPZh9BOjkQs" data-title="Large Language Models explained briefly" data-author="3Blue1Brown" data-min="8" data-watch="Całość, najlepiej przed nagraniem własnego wyjaśnienia. Najkrótsza dobra wizualizacja całego mechanizmu."></div>

- [Hugging Face: LLM Course](https://huggingface.co/learn/llm-course/chapter1/1)
- [Karpathy: Deep Dive into LLMs](https://www.youtube.com/watch?v=7xTGNNLPyMI): ponad 3 godziny, na później

**Dalej:** „Wywołanie modelu z kodu”.
