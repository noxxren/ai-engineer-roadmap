---
id: ag-loop
created: 2026-12-16
minutes: 45
---
## Po co?

„Szukam prezentu dla rekonstruktora, do 300 zł, nie broń.” Jedno wyszukanie nie wystarczy. Trzeba spróbować kilku haseł, porównać wyniki, może dopytać. Ile kroków? Nie wiadomo z góry.

Właśnie wtedy potrzebny jest **agent**: model, który sam wybiera następny krok.

**Cel lekcji:** agent w ok. 100 liniach Pythona, bez frameworka, z limitem kroków i kosztu.

## Rozgrzewka

Czym różni się przepis na ciasto od polecenia „zrób coś z tego, co jest w lodówce”?

<details><summary>Odpowiedź</summary>

W przepisie kolejność ustalił autor. W drugim przypadku każdy krok zależy od tego, co znajdziesz. Pierwsze to workflow, drugie to agent.
</details>

## Cała tajemnica to pętla

```flow Powtarzaj aż do odpowiedzi
in Model | co teraz?
pl Prośba o narzędzie | search("pas")
ok Twój kod | wykonuje i dopisuje wynik
in Model | widzi wynik, co teraz?
pl Odpowiedź | koniec pętli
```

To „Tool use” z etapu 2, zamknięte w `while`. LangGraph, CrewAI i inne budują na tym samym.

> 📓 Narysuj pętlę i zaznacz, gdzie się kończy. Dopisz, co jeszcze powinno ją zatrzymać.

## Minimalny agent

```python loop.py
from dataclasses import dataclass, field

@dataclass
class Call:                     # prośba modelu o narzędzie
    name: str
    args: dict

@dataclass
class Answer:                   # końcowa odpowiedź
    text: str

@dataclass
class Run:
    messages: list = field(default_factory=list)
    steps: int = 0
    stop: str = ""

LISTINGS = [{"id": 1, "title": "Miecz LARP", "price": 120},
            {"id": 2, "title": "Miecz stalowy", "price": 900}]

def search(query: str) -> list[dict]:
    return [x for x in LISTINGS if query.lower() in x["title"].lower()]

TOOLS = {"search": search}

def run_agent(model, question: str, max_steps: int = 5) -> Run:
    run = Run(messages=[("user", question)])
    while run.steps < max_steps:
        run.steps += 1
        reply = model(run.messages)
        if isinstance(reply, Answer):
            run.messages.append(("assistant", reply.text))
            run.stop = "odpowiedź"
            return run
        run.messages.append(("assistant", reply))
        try:
            result = TOOLS[reply.name](**reply.args)
        except (KeyError, TypeError) as e:
            result = f"Błąd: {e}. Dostępne: {', '.join(TOOLS)}"
        run.messages.append(("tool", result))
    run.stop = "limit kroków"
    return run
```

`model` to parametr, więc w teście podstawiasz zwykłą funkcję.

```python Dwa udawane modele
def good(messages):
    if messages[-1][0] == "user":
        return Call("search", {"query": "miecz"})
    cheapest = min(messages[-1][1], key=lambda x: x["price"])
    return Answer(f"Najtańszy: {cheapest['title']}")

def stubborn(messages):                       # ciągle się myli
    return Call("find", {"q": "miecz"})

for model in (good, stubborn):
    run = run_agent(model, "Jaki macie najtańszy miecz?")
    print(run.steps, run.stop, "|", run.messages[-1])
```

<details><summary>Wynik</summary>

```text
2 odpowiedź | ('assistant', 'Najtańszy: Miecz LARP')
5 limit kroków | ('tool', "Błąd: 'find'. Dostępne: search")
```

Bez limitu drugi agent działałby bez końca, a Ty płaciłbyś lub płaciłabyś za każdy krok.
</details>

## Hamulce

```picker Każdy chroni przed czym innym
[["Kroki", "<div class='cell ok'><b>Najwyżej N obrotów pętli</b></div><p class='note'>Przed zapętleniem. Ustaw trochę powyżej tego, czego potrzebuje trudne zadanie.</p>"],
["Koszt", "<div class='cell ok'><b>Suma tokenów lub kwota</b></div><p class='note'>Historia rośnie z każdym krokiem, więc dziesiąty kosztuje znacznie więcej niż pierwszy.</p>"],
["Czas", "<div class='cell ok'><b>Termin dla całości</b></div><p class='note'>Użytkownik czeka, a narzędzie może się zawiesić.</p>"],
["Powtórki", "<div class='cell wait'><b>To samo wywołanie trzeci raz</b></div><p class='note'>Znak, że model nie rozumie wyniku. Przerwij albo podpowiedz w komunikacie błędu.</p>"]]
```

Limit to nie wyjątek. Zwróć to, co agent już ustalił, i powiedz, że nie skończył.

## Workflow czy agent?

```quiz Co wybierzesz?
{"options": ["Workflow", "Agent"], "questions": [
["Ocena oferty: pobierz, zapytaj model, zapisz werdykt.", 0, "Kroki są znane. Tak działa moderator."],
["Znalezienie przyczyny błędu w nieznanym repozytorium.", 1, "Kolejny plik zależy od tego, co było w poprzednim."],
["Tłumaczenie opisu, a potem sprawdzenie długości.", 0, "Dwa kroki, zawsze w tej kolejności."],
["Zebranie zestawu: hełm, pas i tunika w budżecie 500 zł.", 1, "Trzeba próbować, porównywać i cofać wybory."]
]}
```

| | Workflow | Agent |
|---|---|---|
| Kolejność ustala | kod | model |
| Koszt | przewidywalny | zmienny |
| Testy | każdy krok osobno | całe przebiegi, wiele razy |
| Błąd | wiadomo gdzie | trzeba czytać historię |

**Zacznij od workflow.** Po agenta sięgaj, gdy nie umiesz narysować kolejności kroków.

## Zapis przebiegu

Agent bez historii jest nie do naprawienia. Zapisuj każdy krok: prośbę, argumenty, wynik, tokeny, czas i powód zakończenia. To odpowiednik zakładki Network dla agenta.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Asystent zakupowy z trzema narzędziami tylko do odczytu.

```flow Przykładowy przebieg
wait Kupujący | prezent do 300 zł, nie broń
in Krok 1 | szukaj: pas
in Krok 2 | szukaj: sakwa
in Krok 3 | szczegóły dwóch ofert
ok Odpowiedź | dwie propozycje z linkami
```

### Dlaczego tu agent, a w moderacji nie

| Zadanie | Wybór | Powód |
|---|---|---|
| Moderacja | workflow | Zawsze te same kroki, ważna przewidywalność |
| Asystent | agent | Liczba wyszukań zależy od wyników |

Odrzucona opcja: **agent do wszystkiego**. Moderacja stałaby się droższa i trudniejsza do sprawdzenia, bez żadnego zysku.

</div>

## Ćwiczenie: agent od zera

1. Podłącz do pętli prawdziwy model i narzędzie `search`.
2. Dodaj `get_listing(id)` oraz limit kosztu i czasu.
3. Zapisuj przebieg do pliku JSONL.
4. Testy z udawanym modelem: sukces, nieznane narzędzie, limit kroków, limit kosztu.

**Gotowe, gdy:**
- całość ma ok. 100 linii i umiesz wyjaśnić każdą,
- po przekroczeniu limitu użytkownik dostaje częściową odpowiedź,
- z pliku odtworzysz, dlaczego agent wybrał dane narzędzie,
- umiesz wskazać zadanie, przy którym ten agent jest zbędny.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Agent to model w pętli: prosi o narzędzie, kod je wykonuje, wynik wraca i tak do skutku albo do limitu. Napisałem taką pętlę bez frameworka, z limitem kroków, kosztu i czasu. Jeśli umiem narysować kolejność kroków, wybieram zwykły workflow, bo jest tańszy i łatwiejszy do testowania”.

Powiedz „napisałem” po ćwiczeniu.

</div>

<details><summary>Kiedy nie warto używać agenta?</summary>

Gdy kroki są znane, błąd jest drogi albo wynik musi być powtarzalny. Moderacja ofert spełnia wszystkie trzy warunki.
</details>

<details><summary>Agent kręci się w kółko. Co robisz?</summary>

Czytam przebieg. Zwykle wynik narzędzia nic mu nie mówi albo zadanie nie ma jasnego końca. Poprawiam komunikat i warunek zakończenia, a limit zostaje jako bezpiecznik.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Agent** = model + narzędzia + pętla + stop.
- **Workflow:** kolejność w kodzie. Wybieraj domyślnie.
- **Hamulce:** kroki, koszt, czas, powtórki.
- **Zapis przebiegu** to jedyny sposób na debugowanie.
</details>

## 🎬 Film i źródła

<div data-yt="uhJJgc-0iTQ" data-title="Building more effective AI agents" data-author="Anthropic" data-min="19" data-watch="Całość, najlepiej po napisaniu własnej pętli. Wypisz, co autorzy zmieniliby w prostym agencie."></div>

- [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)

**Dalej:** „Projektowanie narzędzi”.
