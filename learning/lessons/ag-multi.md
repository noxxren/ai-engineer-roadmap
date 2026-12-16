---
id: ag-multi
created: 2026-12-16
minutes: 30
---
## Po co?

„Zróbmy agenta-menedżera, agenta-analityka, agenta-programistę i agenta-testera.” Brzmi jak firma, wygląda świetnie na schemacie. W praktyce każdy przekazuje następnemu streszczenie, a po trzecim nikt nie pamięta, o co prosił użytkownik.

**Cel lekcji:** podajesz przykład, gdzie drugi agent jest uzasadniony, i taki, gdzie nie.

## Rozgrzewka

Zabawa w głuchy telefon: pięć osób, jedno zdanie. Co dochodzi na koniec?

<details><summary>Odpowiedź</summary>

Coś podobnego, ale bez szczegółów. Każde przekazanie między agentami to takie ogniwo: idzie streszczenie, a nie cała wiedza.
</details>

## Trzy dobre powody

```picker Kiedy drugi agent pomaga?
[["Niezależna ocena", "<div class='cell ok'><b>Recenzent nie zna uzasadnień autora</b></div><p class='note'>Korzyść daje czysty kontekst, a nie nazwa roli.</p>"],
["Praca równoległa", "<div class='cell ok'><b>Pięć niezależnych plików do przejrzenia</b></div><p class='note'>Krócej, ale nie taniej. Części nie mogą od siebie zależeć.</p>"],
["Izolacja", "<div class='cell ok'><b>Przeszukanie 80 plików, wynik w 10 zdaniach</b></div><p class='note'>Śmieci zostają w kontekście pomocnika. Dotyczy też uprawnień: jeden ma tylko odczyt.</p>"]]
```

> 📓 Zapisz trzy słowa: **niezależność, równoległość, izolacja**. Jeśli nie pasuje żadne, wystarczy jeden agent.

## Najczęstszy zły powód

„Bo tak pracują ludzie.” Ludzie dzielą się rolami, bo nikt nie umie wszystkiego. Model grający testera i model grający programistę to **ten sam model** z inną instrukcją.

```quiz Jeden agent czy więcej?
{"options": ["Jeden", "Więcej"], "questions": [
["Napisanie funkcji i testów do niej.", 0, "Ten sam kontekst jest potrzebny do obu. Przekazanie gubi szczegóły."],
["Sprawdzenie kodu, który agent właśnie napisał.", 1, "Niezależność. Autor wierzy własnemu uzasadnieniu."],
["Przeszukanie 12 niezależnych modułów pod kątem tego samego błędu.", 1, "Części od siebie nie zależą, więc można je sprawdzać równolegle, a śmieci zostają w osobnych kontekstach."],
["Zaplanowanie, a potem wykonanie małej zmiany.", 0, "Dwa kroki jednej pracy. Wystarczy plan zapisany w pliku."]
]}
```

## Rachunek

Załóżmy: zasady i opis zadania to 5 tys. tokenów, a materiał 15 tys.

```flow Ten sam materiał, trzy razy
pl Jeden agent | 20 tys. tokenów na start
, bad Trzech agentów | 60 tys. na start
, wait Do tego streszczenia | i wywołania koordynatora
```

Liczby są przykładowe. Zasada jest stała: **każdy agent płaci za kontekst od nowa**. Dochodzą trudniejsze debugowanie i błędy na styku.

## Układy, które mają sens

| Układ | Jak działa | Gdzie |
|---|---|---|
| Autor i recenzent | jeden tworzy, drugi ocenia, limit rund | kod, teksty |
| Koordynator i pomocnicy | jeden dzieli i składa, reszta szuka | badanie wielu źródeł |
| Kolejka specjalistów | stała kolejność, każdy ma jedno pytanie | przegląd zmian |

W każdym układzie **jeden** agent odpowiada za wynik. Dwóch piszących do tego samego pliku to wyścig, jak w lekcji „Model bazy i transakcje”.

## Dobre przekazanie pracy

| Element | Przykład |
|---|---|
| Cel | „Znajdź miejsca, które wywołują `moderate()`” |
| Granice | „Tylko `apps/server`, nic nie zmieniaj” |
| Co już wiadomo | „Wywołanie z AI znam, szukam pozostałych” |
| Format wyniku | „Lista: plik, linia, warunek” |
| Kiedy skończyć | „Gdy przejrzysz wszystkie kontrolery” |

Jeśli nie umiesz napisać takiego polecenia w pięciu zdaniach, zadanie nie nadaje się do przekazania.

## 🎭 GearLoot

<div class="gl">

### Jeden wystarczy

| Funkcja | Agentów | Powód |
|---|---|---|
| Moderacja | zero, to workflow | Stałe kroki |
| Asystent zakupowy | jeden | Wspólny kontekst rozmowy |
| Recenzent kodu (Projekt 3) | jeden lub dwóch | Do sprawdzenia pomiarem |

### Kuszący pomysł, którego nie wdrażam

Trzech moderatorów AI i głosowanie. Trzy razy większy koszt, a modele z jednej rodziny mylą się podobnie, więc **zagłosują za tym samym błędem**. Tańsza i lepsza jest eskalacja do człowieka.

### Co sprawdzić w Projekcie 3

Czy drugi recenzent znajduje błędy, których pierwszy nie widzi, i za ile fałszywych alarmów. Wynik „nie opłaca się” też jest wartościowy.

</div>

## Ćwiczenie: jeden kontra dwóch

1. Weź 10 zmian, w tym 6 z podłożonym błędem.
2. Wariant A: jeden recenzent. Wariant B: recenzent i agent, który obala uwagi.
3. Policz znalezione błędy, fałszywe alarmy, tokeny i czas.

**Gotowe, gdy:**
- masz tabelę z czterema liczbami dla obu wariantów,
- umiesz powiedzieć, czy różnica jest większa niż przypadek,
- podajesz koszt jednego dodatkowo usuniętego fałszywego alarmu.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Dodaję agenta z trzech powodów: niezależna ocena, praca równoległa albo izolacja kontekstu. Sens ma na przykład agent obalający uwagi recenzenta, bo nie zna jego uzasadnień. Nie ma sensu pełna ścieżka przy drobiazgach. Domyślnie wybieram jednego, bo każdy kolejny płaci za kontekst od nowa i gubi szczegóły”.

</div>

<details><summary>Zaprojektuj asystenta dla działu obsługi klienta. Ilu agentów?</summary>

Zaczynam od jednego z wyszukiwaniem w bazie wiedzy i przekazaniem do człowieka. Drugiego dodam, gdy pomiar pokaże konkretny problem, np. sprawdzanie odpowiedzi w sprawach finansowych.
</details>

<details><summary>Agenci sobie przeczą. Kto decyduje?</summary>

Ustalam to z góry: kod według zasady albo człowiek. Dyskusja agentów aż do zgody zwykle kończy się uprzejmym przytaknięciem, a nie prawdą.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Niezależność, równoległość, izolacja.** Inaczej jeden agent.
- **Rola to nie kompetencja:** to ten sam model.
- **Każdy płaci** za kontekst od nowa.
- **Jeden właściciel** wyniku.
- Głosowanie podobnych modeli powiela błąd.
</details>

## 🎬 Film i źródła

<div data-yt="sWH0T4Zez6I" data-title="Multi Agent Systems Explained: How AI Agents & LLMs Work Together" data-author="IBM Technology" data-min="8" data-watch="Całość, ale krytycznie. Przy każdym przykładzie zapytaj: który z trzech powodów tu zachodzi?"></div>

- [Claude Code: subagenci](https://code.claude.com/docs/en/sub-agents)
- [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)

**Dalej:** „LangGraph”.
