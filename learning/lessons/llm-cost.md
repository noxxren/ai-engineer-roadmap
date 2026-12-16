---
id: llm-cost
created: 2026-12-16
minutes: 40
---
## Po co?

„Ile kosztuje jedna moderacja?” i „Co, gdy model nie działa?” to dwa pytania, które odróżniają pokaz od produktu. Na oba możesz odpowiedzieć liczbą i schematem.

**Cel lekcji:** znasz koszt jednej oceny, a awaria modelu kończy się przewidywalnie.

## Rozgrzewka

API nie odpowiada. Tysiąc klientów ponawia żądanie równo co sekundę. Co się stanie, gdy serwer wstanie?

<details><summary>Odpowiedź</summary>

Dostanie tysiąc żądań w tej samej chwili i padnie znowu. Dlatego przerwy rosną i są **losowe**.
</details>

## Policz koszt

```python Koszt jednego wywołania
PRICE = {"in": 0.15, "cached": 0.03, "out": 0.50}     # USD za 1 mln tokenów

def cost(prompt: int, cached: int, completion: int) -> float:
    fresh = prompt - cached
    return (fresh * PRICE["in"] + cached * PRICE["cached"]
            + completion * PRICE["out"]) / 1_000_000

print(cost(prompt=4000, cached=0, completion=600))
print(cost(prompt=4000, cached=1500, completion=600))
```

<details><summary>Wynik</summary>

```text
0.0009
0.00072
```

Tysiąc ofert to ok. 0,90 USD, a z cache 0,72 USD. Ceny to cennik GLM-5.3-Flash z 16.12.2026. **Liczby tokenów są założone**, prawdziwe odczytaj z `usage`.
</details>

Wyjście jest tu ponad trzy razy droższe od wejścia, a myślenie modelu liczy się jako wyjście.

> 📓 Przepisz wzór i policz 10 tysięcy ofert miesięcznie.

## Co naprawdę obniża rachunek

| Sposób | Dlaczego działa | Cena |
|---|---|---|
| Krótszy wynik | Wyjście jest najdroższe | Mniej uzasadnienia |
| Mniejsze zdjęcia | Koszt rośnie z polem | Gubisz szczegóły |
| Stały początek promptu | Trafia w cache | Trzeba pilnować kolejności |
| Mniejszy model | Niższa stawka | Sprawdź jakość na zbiorze |
| Zwykły kod przed modelem | Zero tokenów | Tylko proste reguły |
| Paczka bez pośpiechu (batch) | U Claude 50% taniej | Wynik później |

**Kolejność:** najpierw to, co nie psuje jakości. Zmiana modelu dopiero z pomiarem.

## Cache promptów

Dostawca pamięta **początek** żądania. Zmiana jednego znaku unieważnia wszystko, co jest dalej.

```picker Ułożenie promptu
[["Dobrze", "<div class='cell ok'><b>zasady → przykłady → oferta</b>Zasady są identyczne przy każdej ofercie.</div><p class='note'>GLM robi to automatycznie. W Claude dodajesz <code>cache_control</code>, a pierwszy zapis kosztuje ok. 25% więcej.</p>"],
["Źle", "<div class='cell bad'><b>data i godzina → zasady → oferta</b>Początek zmienia się co minutę.</div><p class='note'>Cache prawie nigdy nie trafi, a żadnego błędu nie zobaczysz. Sprawdzaj <code>cached_tokens</code>.</p>"]]
```

Krótkie prompty mogą w ogóle nie trafiać do cache. Próg zależy od modelu.

## Ponowienie

```python Rosnąca, losowa przerwa
import random, time

class ModelDown(Exception): ...      # 429, 5xx, timeout

def with_retry(call, attempts: int = 3, base: float = 0.5, sleep=time.sleep):
    for n in range(attempts):
        try:
            return call()
        except ModelDown:
            if n == attempts - 1:
                raise
            sleep(base * 2**n * random.uniform(0.5, 1))
```

<details><summary>Wynik dla dwóch awarii i sukcesu</summary>

```text
approve
przerwy: [0.28, 0.92]
```

`sleep` jest parametrem, więc test nie czeka naprawdę.
</details>

```quiz Ponowić?
{"options": ["Ponów", "Nie ponawiaj"], "questions": [
["429, za dużo zapytań.", 0, "Po czasie z `Retry-After`, jeśli jest."],
["401, zły klucz.", 1, "Za sekundę będzie tak samo zły. Alarm."],
["529 lub 503, przeciążenie.", 0, "Przejściowe."],
["400, zdjęcie za duże.", 1, "Popraw żądanie."],
["Odpowiedź ucięta przez limit tokenów.", 1, "To samo żądanie znów się utnie. Zwiększ limit."]
]}
```

**Nie rób tego podwójnie.** Oficjalne SDK OpenAI i Anthropic domyślnie ponawiają już dwa razy. Własna pętla z trzema próbami da do dziewięciu wywołań.

## Timeout

Domyślny timeout w SDK Anthropic to 10 minut. Dla kolejki w tle to dużo, dla człowieka przed ekranem wieczność.

```flow Budżet czasu z góry
pl Jedna próba | np. 30 s
pl Liczba prób | np. 3
pl Przerwy | razem kilka sekund
bad Razem | ok. 95 s w najgorszym razie
```

Ustal najpierw czas całkowity, a potem podziel go na próby.

## Gdy model nie odpowiada

```flow Plan na awarię
pl Ponów | 2–3 razy
pl Zapasowy model | jeśli go sprawdziłeś
wait Człowiek | kolejka ręczna
ok Aplikacja | działa dalej
```

Przy wielu błędach z rzędu przestań pytać na chwilę. Nazywa się to **circuit breaker**, czyli bezpiecznik: oszczędza czas i nie dobija dostawcy.

## 🎭 GearLoot

<div class="gl">

### Co już działa

- Węzeł GLM ma dwie próby z przerwą 1,5 s.
- Błąd nie zatrzymuje kolejki, tylko zamienia się w `escalate`. Nigdy w odrzucenie.
- Użytkownik nie czeka: ocena dzieje się w tle.

### Dlaczego awaria to eskalacja

Komentarz w workflow mówi wprost: przy wygasłym kluczu automatyczne odrzucenie skasowałoby szanse **każdej** oferty w kolejce. Wcześniej jedna wadliwa oferta mogła też blokować pozostałe.

### Cena tej decyzji

Eskalacja wyłącza ofertę z kolejki AI na 24 godziny. Dziesięć minut awarii GLM wysyła więc oferty z tego czasu do ludzi, choć chwilę później AI mogłaby je ocenić.

```flow Propozycja: rozdziel dwa rodzaje błędów
bad Filtr treści | eskaluj od razu
bad 429, 5xx, timeout | zostaw w kolejce, policz próbę
wait Trzecia nieudana próba | eskaluj
```

Dzięki licznikowi wadliwa oferta nie zablokuje kolejki, a krótka awaria nie zasypie moderatorów.

### Co wdrożyć

Zapis tokenów, czasu i modelu przy każdym werdykcie. Bez tego koszt z początku lekcji pozostaje założeniem.

</div>

## Ćwiczenie: rachunek i awaria

1. Oceń 20 ofert i zapisz tokeny, czas oraz koszt każdej.
2. Policz średnią, najdroższą i koszt 10 tysięcy ofert.
3. Dodaj `assess_safe`: ponowienia, timeout, a na końcu eskalacja.
4. Testy z atrapą: dwie awarie i sukces, ciągła awaria, błąd 401.

**Gotowe, gdy:**
- podajesz koszt jednej moderacji z pomiaru,
- testy trwają ułamek sekundy, mimo przerw w kodzie,
- 401 nie jest ponawiane i zostawia głośny ślad,
- umiesz powiedzieć, ile wywołań padnie w najgorszym przypadku.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Koszt liczę z tokenów w każdej odpowiedzi, bo wyjście jest kilka razy droższe od wejścia. Błędy przejściowe ponawiam z rosnącą, losową przerwą i limitem. Gdy model nie działa, oferta trafia do człowieka, więc aplikacja nigdy nie czeka na AI bez końca”.

Kwotę podaj dopiero po swoim pomiarze.

</div>

<details><summary>Rachunek wzrósł trzykrotnie. Od czego zaczynasz?</summary>

Od podziału: więcej wywołań czy więcej tokenów na wywołanie? Potem wejście czy wyjście i która funkcja. Częste przyczyny to ponowienia, rosnąca historia i cache, który przestał trafiać.
</details>

<details><summary>Kiedy większy model jest tańszy?</summary>

Gdy mniejszy częściej się myli, a każda pomyłka kosztuje czas człowieka. Liczę koszt **załatwionej sprawy**, a nie wywołania.
</details>

<details><summary>Po co losowość w przerwach?</summary>

Rozprasza ponowienia w czasie. Bez niej wszyscy klienci wracają jednocześnie i przedłużają awarię.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Koszt** = wejście + cache + wyjście, każde z inną stawką.
- **Stałe na początku**, zmienne na końcu.
- **Ponawiaj** 429, 5xx i timeout. **Nie ponawiaj** 400 i 401.
- **Przerwa** rośnie i jest losowa.
- **Ostatnia deska:** człowiek.
</details>

## 🎬 Film i źródła

<div data-yt="u57EnkQaUTY" data-title="What is Prompt Caching? Optimize LLM Latency with AI Transformers" data-author="IBM Technology" data-min="9" data-watch="Od 1:58 po karcie „Cache promptów”: jak działa, co się nadaje i dlaczego liczy się początek."></div>

- [Claude: prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Claude API: błędy](https://platform.claude.com/docs/en/api/errors)
- [Z.ai: cennik](https://docs.z.ai/guides/overview/pricing)

**Dalej:** koniec etapu. Napisz „przepytaj mnie z API modeli”, a potem etap „Ewaluacja”.
