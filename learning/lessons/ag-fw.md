---
id: ag-fw
created: 2026-12-16
minutes: 45
---
## Po co?

Twoja pętla działa. Teraz agent ma poczekać na moderatora, który wróci jutro rano, a serwer w nocy się zrestartuje. Gdzie jest stan?

To moment, w którym framework zaczyna się opłacać. **LangGraph** pojawia się w ogłoszeniach częściej niż inne, więc na początek wystarczy poznać ten jeden.

**Cel lekcji:** ten sam agent w LangGraph i lista: co zyskałeś lub zyskałaś, a co przepadło.

## Rozgrzewka

Kiedy w Vue przechodzisz z `ref` w komponencie na Pinię?

<details><summary>Odpowiedź</summary>

Gdy stan ma przeżyć komponent i korzysta z niego więcej miejsc. Wcześniej to zbędna ceremonia. Z frameworkiem agentowym jest tak samo.
</details>

## Most z frontendu

| Vue | LangGraph |
|---|---|
| stan w Pinia | `State` (TypedDict) |
| akcja zwraca zmianę | węzeł zwraca zmienione pola |
| `router.push` zależnie od warunku | krawędź warunkowa |
| `persist` w localStorage | checkpointer |
| modal, który czeka na decyzję | `interrupt()` |

**Gdzie analogia się kończy:** po wznowieniu węzeł wykonuje się **od początku**, a nie od miejsca pauzy.

## Trzy pojęcia

```flow Moderacja jako graf
pl START | oferta
in assess | model ocenia
pl route | pewny czy nie?
wait ask_human | pauza na decyzję
ok END | werdykt
```

- **Stan:** wspólny obiekt z danymi.
- **Węzeł:** funkcja. Dostaje stan, zwraca zmiany.
- **Krawędź:** co dalej. Warunkowa wybiera na podstawie stanu.

> 📓 Narysuj graf. Podpisz, które strzałki są stałe, a która warunkowa.

## Kod

```python graph.py
from typing import TypedDict
from langgraph.checkpoint.memory import InMemorySaver   # uv add langgraph
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

class State(TypedDict):
    listing: str
    verdict: str
    decided_by: str

def assess(state: State) -> dict:             # tu byłoby wywołanie modelu
    sure = "tępa krawędź" in state["listing"]
    return {"verdict": "approve" if sure else "escalate", "decided_by": "AI"}

def ask_human(state: State) -> dict:
    answer = interrupt({"oferta": state["listing"],
                        "pytanie": "approve czy reject?"})
    return {"verdict": answer, "decided_by": "człowiek"}

def route(state: State) -> str:
    return "ask_human" if state["verdict"] == "escalate" else END

builder = StateGraph(State)
builder.add_node("assess", assess)
builder.add_node("ask_human", ask_human)
builder.add_edge(START, "assess")
builder.add_conditional_edges("assess", route)
builder.add_edge("ask_human", END)
graph = builder.compile(checkpointer=InMemorySaver())
```

```python Uruchom, zatrzymaj, wznów
easy = {"configurable": {"thread_id": "oferta-1"}}
print(graph.invoke({"listing": "Miecz, tępa krawędź"}, easy))

hard = {"configurable": {"thread_id": "oferta-2"}}
graph.invoke({"listing": "Sztylet, bardzo ostry"}, hard)
print("czeka na:", graph.get_state(hard).next)
print(graph.invoke(Command(resume="reject"), hard))
```

<details><summary>Wynik</summary>

```text
{'listing': 'Miecz, tępa krawędź', 'verdict': 'approve', 'decided_by': 'AI'}
czeka na: ('ask_human',)
{'listing': 'Sztylet, bardzo ostry', 'verdict': 'reject', 'decided_by': 'człowiek'}
```

Sprawdzone na LangGraph 1.3. Między drugim a trzecim wywołaniem mogła minąć noc, o ile stan jest zapisany w bazie.
</details>

## Stan, który przeżyje restart

```picker Gdzie zapisać stan?
[["InMemorySaver", "<div class='cell wait'><b>W pamięci procesu</b></div><p class='note'>Do nauki i testów. Restart kasuje wszystko, także czekające sprawy.</p>"],
["PostgreSQL", "<div class='cell ok'><b>Osobny pakiet z checkpointerem</b></div><p class='note'>Do produkcji. Masz już tę bazę. Pamiętaj o usuwaniu starych wątków, bo stan może zawierać dane osobowe.</p>"]]
```

`thread_id` to numer sprawy. Musi być **stały i Twój**, np. powiązany z ofertą. Sprawdź też, czy użytkownik ma prawo do wątku, który wznawia.

## Pułapka wznowienia

Po wznowieniu cały węzeł rusza od nowa. Co jest przed `interrupt()`, wykona się **drugi raz**.

```flow Mail wyjdzie dwa razy
bad Węzeł | wyślij mail, potem interrupt
wait Człowiek | odpowiada
bad Węzeł od początku | drugi mail
```

```quiz Bezpieczne przed interrupt()?
{"options": ["Bezpieczne", "Ryzykowne"], "questions": [
["Odczyt oferty z bazy.", 0, "Odczyt można powtórzyć."],
["Wysłanie powiadomienia do moderatora.", 1, "Wyjdzie dwa razy. Daj je do osobnego węzła przed pauzą."],
["Wstawienie wiersza do dziennika.", 1, "Duplikat, chyba że zapis jest idempotentny."],
["Płatne wywołanie modelu.", 1, "Zapłacisz dwa razy i możesz dostać inną odpowiedź. Osobny węzeł."]
]}
```

Po długiej przerwie sprawdź też, czy świat się nie zmienił. Oferta mogła zostać wycofana.

## Co zyskujesz, co tracisz

| Zyskujesz | Tracisz |
|---|---|
| Zapis i wznowienie | Prostotę: ok. 100 linii, które znasz |
| Pauzę na człowieka | Krótki ślad błędu |
| Widoczny graf | Niezależność od zmian w bibliotece |
| Strumieniowanie kroków | Czas na naukę pojęć |

```flow Kiedy po niego sięgnąć
pl Jedna pętla, jedna sesja | własny kod
, wait Pauzy, wznowienia, rozgałęzienia | LangGraph
, in Prosta kolejka z ponowieniem | zwykła kolejka zadań
```

LangChain i LangGraph to nie to samo. LangChain daje gotowe klocki i integracje, a LangGraph steruje przebiegiem. Drugiego możesz używać bez pierwszego.

## 🎭 GearLoot

<div class="gl">

### Uczciwa ocena

**GearLoot nie potrzebuje LangGraph.** Dlatego ten temat nie ma maski na mapie.

Czekanie na moderatora już działa, bez frameworka: oferta ma status `pending_review` w bazie. Stan sprawy **jest** w PostgreSQL, a człowiek „wznawia” ją, klikając w backoffice.

### Co powiedzieć na rozmowie

„Przepisałem swoją pętlę agenta na LangGraph, żeby go poznać. W moderacji zostałem przy statusie w bazie, bo daje to samo prostszymi środkami”. Powiedz tak po ćwiczeniu. Uzasadniona rezygnacja pokazuje więcej niż użycie narzędzia.

### Kiedy zmieniłbym zdanie

Gdyby asystent prowadził wieloetapowe sprawy z kilkoma pauzami, np. negocjację zamówienia na wymiar.

</div>

## Ćwiczenie: ten sam agent, drugi raz

1. Przepisz swoją pętlę z lekcji „Pętla agenta od zera” na graf: węzeł modelu, węzeł narzędzi, krawędź warunkowa.
2. Dodaj pauzę przed `send_message`.
3. Zamień pamięć na zapis w bazie. Zabij proces w trakcie pauzy i wznów sprawę.
4. Uruchom te same testy dla obu wersji.

**Gotowe, gdy:**
- sprawa wznawia się po restarcie programu,
- nic nie wykonuje się dwa razy,
- masz listę: co zyskane, co stracone, ile linii w każdej wersji,
- umiesz powiedzieć, którą wybierzesz dla GearLoot i dlaczego.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Najpierw napisałem pętlę agenta sam, potem tę samą w LangGraph. Framework daje zapis stanu, wznowienie i pauzę na człowieka. Trzeba pamiętać, że po wznowieniu węzeł rusza od początku, więc skutki uboczne trzymam osobno. W moim marketplace wystarczył status w bazie”.

Powiedz tak po wykonaniu ćwiczenia.

</div>

<details><summary>Kiedy wybierzesz LangGraph zamiast własnego kodu?</summary>

Przy długich sprawach z pauzami, rozgałęzieniami i wznowieniem po awarii, szczególnie gdy zespół już go zna. Dla jednej pętli wolę własny kod.
</details>

<details><summary>Znasz CrewAI, AutoGen albo inne?</summary>

Znam pojęcia wspólne dla wszystkich: pętla, narzędzia, stan, przekazanie. Praktycznie pracowałem z LangGraph. Nowy framework poznam, sprawdzając, gdzie trzyma stan i jak się wznawia.
</details>

<details><summary>Jak testujesz graf?</summary>

Węzły to zwykłe funkcje, więc testuję je osobno. Potem całe ścieżki z udawanym modelem, w tym pauzę, wznowienie i odmowę.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Stan, węzły, krawędzie.**
- **Checkpointer** + `thread_id` = wznowienie.
- **interrupt()** czeka na człowieka.
- Węzeł po wznowieniu rusza **od początku**.
- Framework, gdy potrzebujesz **pauz i trwałości**.
</details>

## 🎬 Film i źródła

<div data-yt="cUfLrn3TM3M" data-title="LangGraph Explained for Beginners" data-author="KodeKloud" data-min="13" data-watch="Całość przed ćwiczeniem. Kod porównuj z dokumentacją, bo biblioteka szybko się zmienia."></div>

- [LangGraph: przegląd](https://docs.langchain.com/oss/python/langgraph/overview)
- [LangGraph: interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)

**Dalej:** Projekt 3, a potem sekcja 📐 i lekcja „Przebieg rozmowy projektowej”.
