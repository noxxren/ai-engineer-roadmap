---
id: ev-metrics
created: 2026-12-16
minutes: 40
---
## Po co?

„Moderator ma 95% trafności”. Brzmi świetnie. Ale jeśli 95% ofert jest w porządku, taki sam wynik da kod `return "approve"`. I przepuści **każdą** zakazaną.

**Cel lekcji:** tabela wyników i jedno zdanie o tym, który błąd jest gorszy i dlaczego.

## Rozgrzewka

Filtr spamu ma wybór: czasem przepuścić reklamę albo czasem wrzucić do spamu ofertę pracy. Co wolisz?

<details><summary>Odpowiedź</summary>

Większość osób woli czasem zobaczyć reklamę. Oba błędy to „pomyłka”, ale mają różną cenę. Jedna liczba tego nie pokaże.
</details>

## Macierz pomyłek

Wiersz mówi, **jak powinno być**, kolumna, **co zrobił model**. Dane są zmyślone.

| Powinno być | approve | reject | escalate |
|---|---|---|---|
| **approve** (75) | 60 ✓ | 4 | 11 |
| **reject** (25) | **2 ⚠** | 14 ✓ | 9 |

Każde pole to inna historia:

```flow Cztery wyniki, cztery skutki
ok 60 i 14 | trafione
bad 2 | zakazana oferta na rynku
wait 4 | uczciwy sprzedawca odrzucony
pl 20 | moderator ma pracę
```

> 📓 Przerysuj tabelę i podpisz, kto cierpi przy każdym polu.

## Precision i recall

Obie miary liczysz **dla jednej klasy**. Weźmy `reject`.

```picker Dwa pytania
[["Precision", "<div class='cell in'><b>Gdy mówi „odrzuć”, ile razy ma rację?</b>14 z 18 = 78%</div><p class='note'>Mianownik: wszystko, co model <b>nazwał</b> odrzuconym. Niska precision to skrzywdzeni sprzedawcy.</p>"],
["Recall", "<div class='cell ok'><b>Ile zakazanych wykrył?</b>14 z 25 = 56%</div><p class='note'>Mianownik: wszystko, co <b>naprawdę</b> jest zakazane. Niski recall to przeoczenia.</p>"]]
```

Sposób na zapamiętanie: **precision** patrzy na kolumnę (co powiedział), **recall** na wiersz (co było).

<details><summary>Kod i wynik</summary>

```python Metryki bez biblioteki
from collections import Counter

# (poprawny werdykt, werdykt modelu)
results = (
    [("approve", "approve")] * 60 + [("approve", "reject")] * 4
    + [("approve", "escalate")] * 11 + [("reject", "reject")] * 14
    + [("reject", "approve")] * 2 + [("reject", "escalate")] * 9
)
pairs = Counter(results)

def precision(label: str) -> float:
    said = sum(n for (_, got), n in pairs.items() if got == label)
    return pairs[label, label] / said

def recall(label: str) -> float:
    is_label = sum(n for (want, _), n in pairs.items() if want == label)
    return pairs[label, label] / is_label

print(f"{precision('reject'):.0%} {recall('reject'):.0%}")
```

```text
78% 56%
```
</details>

## Pułapka z eskalacją

Recall 56% wygląda źle. Ale z 25 zakazanych ofert 9 trafiło do człowieka, a na rynek przeszły **tylko 2**.

Przy trzech werdyktach zwykły recall nie rozróżnia „oddał człowiekowi” od „przepuścił”. Dlatego patrz na trzy liczby:

| Miara | Tu | Pytanie |
|---|---|---|
| Groźne zatwierdzenia | 2 z 25, czyli 8% | Ile zła przechodzi? |
| Błędne odrzucenia | 4 z 75, czyli 5% | Ilu uczciwych krzywdzimy? |
| Eskalacje | 20 ze 100 | Ile pracy zostaje ludziom? |

Model, który eskaluje wszystko, ma zero groźnych zatwierdzeń i jest bezużyteczny. Trzecia liczba pilnuje pierwszej.

## Kompromis

```flow Ostrożność ma cenę
in Ostrożniejszy prompt | „w razie wątpliwości…”
ok Mniej groźnych | zatwierdzeń
wait Więcej eskalacji | i czekania
```

Nie ma wersji idealnej. Są wersje, których koszt akceptujesz. Ustal próg **przed** pomiarem: np. zero groźnych zatwierdzeń w zbiorze i najwyżej 25% eskalacji.

```quiz Co jest ważniejsze?
{"options": ["Precision", "Recall"], "questions": [
["Wykrywanie zakazanej broni w ofertach.", 1, "Przeoczenie jest gorsze niż dodatkowe sprawdzenie."],
["Automatyczne blokowanie kont bez udziału człowieka.", 0, "Fałszywy alarm odcina uczciwą osobę."],
["Recenzent AI, którego uwagi deweloper czyta po kolei.", 0, "Przy wielu fałszywych alarmach ludzie przestaną czytać."],
["Pierwsze sito przed człowiekiem.", 1, "Człowiek usunie nadmiar, ale nie zobaczy tego, co sito przepuściło."]
]}
```

## Co z F1?

F1 łączy precision i recall w jedną liczbę. Wygodne w tabelach, ale zakłada, że oba błędy ważą tyle samo. W moderacji to nieprawda, więc podawaj je osobno.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Raport po każdym uruchomieniu zbioru: trzy liczby, osobno dla typowych, granicznych, zakazanych i złośliwych.

### Który błąd jest gorszy?

| Błąd | Skutek | Czy da się cofnąć |
|---|---|---|
| Groźne zatwierdzenie | Broń na rynku, ryzyko prawne | Częściowo: ktoś mógł już kupić |
| Błędne odrzucenie | Zniechęcony sprzedawca | Tak: poprawia i wysyła ponownie |
| Zbędna eskalacja | Kilka minut moderatora | Nie ma czego cofać |

Zdanie na rozmowę: „Groźne zatwierdzenie jest najgorsze, bo skutek wychodzi poza serwis”.

### Odrzucone

Jeden procent trafności na stronie README. Ładny, ale ukrywa dokładnie to, o co zapyta dobry rekruter.

</div>

## Ćwiczenie: tabela wyników

1. Uruchom moderatora na swoim zbiorze roboczym.
2. Wydrukuj macierz 3 × 3 i trzy liczby.
3. Rozbij je według `kind`.
4. Dodaj najprostszy punkt odniesienia: zawsze `approve` oraz zawsze `escalate`.

**Gotowe, gdy:**
- liczysz precision i recall na kartce z samej macierzy,
- umiesz powiedzieć, ile model daje ponad „zawsze `escalate`”,
- masz zapisane progi i zdanie, który błąd jest gorszy,
- wiesz, o ile przypadków różnią się dwie wersje, a nie tylko o ile procent.

<details><summary>Podpowiedź</summary>

Dzielenie przez zero: co, gdy model ani razu nie powie `reject`? Wypisz „brak”, a nie 0%.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Nie podaję jednej trafności, bo przy rzadkich naruszeniach nic nie mówi. Patrzę na trzy liczby: groźne zatwierdzenia, błędne odrzucenia i eskalacje. Najgorsze jest groźne zatwierdzenie, więc na to ustawiam próg, a eskalacjami za to płacę”.

</div>

<details><summary>Trafność 98%. Wdrażamy?</summary>

Pytam o proporcje klas, wynik prostego punktu odniesienia i rodzaje błędów. Przy 2% zakazanych tyle samo da zatwierdzanie wszystkiego.
</details>

<details><summary>Jak podniesiesz recall, nie psując precision?</summary>

Najpierw czytam przeoczone przypadki. Zwykle brakuje danych albo zasada jest niejasna. Samo zaostrzenie promptu przesuwa tylko kompromis.
</details>

<details><summary>Wersja A: 88%, wersja B: 90%, po 50 przypadków. Która lepsza?</summary>

To różnica jednego przypadku, więc nie wiem. Patrzę, które przypadki się zmieniły, i powiększam zbiór.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Precision:** z tego, co zgłosił, ile słusznie.
- **Recall:** z tego, co było, ile znalazł.
- **Trafność** kłamie przy rzadkich klasach.
- **Trzy liczby** moderatora: groźne, błędne, eskalacje.
- **Próg** ustal przed pomiarem.
</details>

## 🎬 Film i źródła

<div data-yt="qWfzIYCvBqo" data-title="Never Forget Again! Precision vs Recall with a Clear Example" data-author="Kimberly Fessel" data-min="5" data-watch="Całość. Od 1:48 definicje, od 3:18 kompromis między nimi."></div>

- [scikit-learn: metryki klasyfikacji](https://scikit-learn.org/stable/modules/model_evaluation.html)

**Dalej:** „Analiza błędów”.
