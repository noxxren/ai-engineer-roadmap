---
id: sd-numbers
created: 2026-12-16
minutes: 40
---
## Po co?

„Ile to będzie kosztować miesięcznie?” Odpowiedź „to zależy” kończy temat. Odpowiedź „około 200 dolarów na małym modelu i 6 tysięcy na dużym, policzę na głos” otwiera rozmowę o wyborze.

Nikt nie oczekuje dokładności. Chodzi o **rząd wielkości**: 10, 100 czy 1000.

**Cel lekcji:** w 5 minut liczysz na kartce ruch w szczycie i koszt miesięczny.

## Rozgrzewka

Doba ma 86 400 sekund. Zaokrąglij ją tak, żeby dzielić w pamięci.

<details><summary>Odpowiedź</summary>

100 tysięcy. Milion zapytań na dobę to wtedy ok. 10 na sekundę. Prawdziwy wynik to 11,6, więc błąd nic tu nie zmienia.
</details>

## Cztery działania

```flow Od ludzi do pieniędzy
in Ruch | ile wywołań na dobę
pl Szczyt | ile naraz w najgorszej godzinie
pl Tokeny | wejście, cache, wyjście
bad Koszt | tokeny × cena × ruch
```

Każdą liczbę poprzedź słowem **„zakładam”**. Rozmówca poprawi założenie, a rachunek zostanie.

> 📓 Przepisz cztery działania i zapamiętaj: doba to ok. 100 tys. sekund.

## Przykład: czat obsługi klienta

Zakładam 2000 rozmów dziennie po 5 odpowiedzi. Jedna odpowiedź to 5000 tokenów wejścia, z czego 2000 z cache, i 400 tokenów wyjścia.

```python Cały rachunek
PRICE = {                      # USD za 1 mln tokenów: wejście, cache, wyjście
    "GLM-5.3-Flash": (0.15, 0.03, 0.50),
    "Claude Opus 5.5": (4.00, 0.20, 20.00),
}
conversations, turns = 2000, 5         # na dobę
fresh, cached, out = 3000, 2000, 400   # tokeny na odpowiedź
seconds = 8                            # czas jednej odpowiedzi
peak_share = 0.20                      # część ruchu w najgorszej godzinie

replies = conversations * turns
per_hour = replies * peak_share
print("odpowiedzi na dobę:", replies)
print("szczyt na sekundę:", round(per_hour / 3600, 2))
print("naraz w szczycie:", round(per_hour / 3600 * seconds, 1))
print("tokeny na minutę:", round(per_hour / 60 * (fresh + cached + out)))
for name, (i, c, o) in PRICE.items():
    one = (fresh * i + cached * c + out * o) / 1_000_000
    print(f"{name}: {one:.5f} USD, miesięcznie {one * replies * 30:.0f} USD")
```

<details><summary>Wynik</summary>

```text
odpowiedzi na dobę: 10000
szczyt na sekundę: 0.56
naraz w szczycie: 4.4
tokeny na minutę: 180000
GLM-5.3-Flash: 0.00071 USD, miesięcznie 213 USD
Claude Opus 5.5: 0.02040 USD, miesięcznie 6120 USD
```

Ceny z cenników z 16.12.2026. Pominięty jest koszt zapisu do cache, a ten sam tekst ma u różnych dostawców inną liczbę tokenów. Na rząd wielkości to wystarcza.
</details>

## Co mówią te liczby

| Liczba | Wniosek |
|---|---|
| 0,56 na sekundę | Jeden serwer wystarczy. Kubernetes byłby przesadą |
| 4–5 naraz | Długo trwające żądania obsłuży zwykły `async` |
| 180 tys. tokenów na minutę | Sprawdź limit swojego konta u dostawcy |
| 213 czy 6120 USD | Warto zmierzyć, czy mały model wystarczy |

**Liczba bez wniosku jest zbędna.** Po każdym rachunku powiedz „czyli…”.

## Ile naraz?

Wzór, który warto znać: **naraz = przybywa na sekundę × czas trwania**. Nazywa się prawem Little’a.

Znasz to z restauracji: 2 osoby na minutę, każda siedzi 30 minut, czyli potrzeba 60 miejsc. Dlatego wolny model zajmuje więcej zasobów, nawet gdy ruch się nie zmienia.

```picker Co się stanie, gdy odpowiedź trwa dłużej?
[["8 sekund", "<div class='cell ok'><b>0,56 × 8 ≈ 4–5 naraz</b></div>"],
["40 sekund", "<div class='cell wait'><b>0,56 × 40 ≈ 22 naraz</b></div><p class='note'>Agent z kilkoma krokami. Więcej otwartych połączeń i większa szansa na limit.</p>"],
["40 s i ruch × 10", "<div class='cell bad'><b>5,6 × 40 ≈ 224 naraz</b></div><p class='note'>Pora na kolejkę, limity na użytkownika i rozmowę o krótszej drodze.</p>"]]
```

## Budżet czasu

Ustal, ile użytkownik poczeka, i rozdziel to na kroki.

```flow Założenie: pierwsze słowo do 2 sekund
pl Uprawnienia | 50 ms
pl Wyszukanie | 150 ms
pl Reranking | 300 ms
in Model, pierwszy token | 1200 ms
ok Razem | 1,7 s
```

Wartości są przykładowe, swoje zmierz. Morał: **streaming** skraca oczekiwanie na pierwsze słowo, ale nie całość. Drugie wywołanie modelu przed odpowiedzią rozbija ten budżet.

## Koszt sprawy, nie wywołania

Człowiek załatwia sprawę w 10 minut, godzina jego pracy kosztuje firmę 60 zł, czyli sprawa to 10 zł. Asystent za 20 groszy rozwiązuje 40% spraw.

- Ze 100 spraw asystent załatwia 40, człowiek 60.
- Koszt: 100 × 0,20 + 60 × 10 = **620 zł zamiast 1000 zł**.

Pięć razy droższy model (1 zł), który rozwiązuje 50%, daje 100 + 500 = **600 zł**. Wychodzi taniej. Wszystkie liczby są założone, ale sposób myślenia działa zawsze.

## Sprawdź się

```quiz Co z tego wynika?
{"options": ["Problem", "W porządku"], "questions": [
["Nocny raport: 10 tys. dokumentów, 6 s każdy, jeden po drugim, 8 godzin czasu.", 0, "60 tys. sekund to prawie 17 godzin. Trzeba co najmniej trzech naraz."],
["Czat: 100 rozmów dziennie na małym modelu, budżet 100 USD.", 1, "Przy założeniach z lekcji to ok. 11 USD miesięcznie."],
["Agent: 10 kroków, każdy dokleja historię, koszt liczony jak za 10 pierwszych kroków.", 0, "Historia rośnie, więc późniejsze kroki kosztują więcej."],
["Ruch 1 zapytanie na sekundę, odpowiedź 5 s, serwer obsługuje 50 naraz.", 1, "Potrzeba ok. 5 miejsc."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Policz własną kolejkę

Workflow rusza co 3 minuty, bierze do 20 ofert i ocenia je **jedną po drugiej**.

```flow Dwie granice
pl Górny limit | 20 przebiegów × 20 = 400 na godzinę
, bad Granica czasu | 180 s ÷ 20 = 9 s na ofertę
```

</div>

## Ćwiczenie: trzy kartki

Na każdą masz 5 minut, bez kalkulatora. Potem sprawdź skryptem.

1. **Faktury:** firma dostaje 3000 skanów miesięcznie, po 2 strony. Koszt i czas, jeśli wynik ma być rano.
2. **Asystent w aplikacji:** 50 tys. użytkowników, 5% pyta raz dziennie. Szczyt i koszt miesięczny.
3. **Recenzent kodu:** 40 zmian dziennie, 10 kroków agenta, historia rośnie o 3 tys. tokenów na krok.

**Gotowe, gdy:**
- wynik z kartki różni się od skryptu najwyżej dwukrotnie,
- po każdej liczbie stoi wniosek dla projektu,
- umiesz wskazać założenie, które najmocniej zmienia rachunek.

<details><summary>Podpowiedź do trzeciego zadania</summary>

Wypisz wejście dla kroku 1, 2 i 3. Suma rośnie jak 1 + 2 + 3 + …, a nie jak 10 × 1. Sprawdź też, co zmieni cache.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Zakładam 10 tysięcy odpowiedzi dziennie i 20% ruchu w szczytowej godzinie. To mniej niż jedno zapytanie na sekundę, więc skala nie jest problemem. Jest nim koszt: na dużym modelu ok. 6 tysięcy dolarów miesięcznie, na małym ok. 200. Dlatego zacznę od pomiaru, czy mały wystarczy”.

</div>

<details><summary>Budżet jest dziesięć razy mniejszy. Co robisz?</summary>

Po kolei: stały początek promptu pod cache, mniej fragmentów w kontekście, krótsza odpowiedź, gotowe odpowiedzi na najczęstsze pytania bez modelu. Dopiero potem mniejszy model, z pomiarem jakości. Na końcu węższy zakres.
</details>

<details><summary>A jeśli ruch wzrośnie stukrotnie?</summary>

Najpierw limit dostawcy, potem koszt, a dopiero na końcu serwer. Pomagają limity na użytkownika, kolejka dla spraw niepilnych i umowa o wyższy limit.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- Doba ≈ **100 tys. sekund**.
- Naraz = **na sekundę × czas trwania**.
- Koszt = **tokeny × cena × ruch**, wyjście osobno.
- Po liczbie mówię **„czyli…”**.
- Liczę koszt **załatwionej sprawy**.
</details>

## 🎬 Film i źródła

<div data-yt="UC5xf8FbdJc" data-title="Back-Of-The-Envelope Estimation / Capacity Planning" data-author="ByteByteGo" data-min="9" data-watch="Całość. Film z 2022 roku o zwykłych systemach, więc nie ma w nim tokenów ani ceny modelu, ale zaokrąglanie i liczenie ruchu się nie zestarzało."></div>

- [Z.ai: cennik](https://docs.z.ai/guides/overview/pricing)
- [Claude: cennik](https://platform.claude.com/docs/en/about-claude/pricing)
- [Claude: limity zapytań](https://platform.claude.com/docs/en/api/rate-limits)

**Dalej:** „Wybór rozwiązania i awarie”.
