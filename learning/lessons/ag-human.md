---
id: ag-human
created: 2026-12-16
minutes: 35
---
## Po co?

Pytanie z rozmowy: „Agent wysłał maila do złego klienta. Jak temu zapobiec?”.

Słaba odpowiedź: „Poprawię prompt”. Dobra: „Agent w ogóle nie mógł go wysłać bez zatwierdzenia adresata”.

**Cel lekcji:** tabela akcji Twojego agenta: sam, za zgodą, nigdy.

## Rozgrzewka

Aplikacja pyta „Czy na pewno?” przy **każdym** kliknięciu. Co zrobisz po tygodniu?

<details><summary>Odpowiedź</summary>

Klikniesz „Tak” bez czytania. Zgoda, o którą pytasz zbyt często, przestaje być kontrolą. Dlatego wybierasz niewiele momentów, ale ważnych.
</details>

## Dwa pytania o każdą akcję

```flow Im gorzej i trwalej, tym więcej człowieka
ok Odwracalna, mały skutek | sam
, wait Odwracalna, duży skutek | sam, z powiadomieniem
, wait Nieodwracalna, mały skutek | za zgodą
, bad Nieodwracalna, duży skutek | człowiek robi sam
```

1. **Czy da się cofnąć?** Mail nie. Szkic maila tak.
2. **Kogo dotknie błąd?** Tylko autora czy obcą osobę?

Pytanie „czy agent to umie?” jest dopiero trzecie. Umie w 99 przypadkach na 100, a Ty projektujesz dla tego jednego.

> 📓 Narysuj tabelkę 2 × 2 i wpisz w każde pole akcję ze swojej aplikacji.

## Ćwicz na przykładach

```quiz Jak potraktujesz tę akcję?
{"options": ["Sam", "Za zgodą", "Nigdy"], "questions": [
["Wyszukanie ofert.", 0, "Odczyt publicznych danych."],
["Wysłanie wiadomości do sprzedawcy w imieniu kupującego.", 1, "Cudza skrzynka, nie da się cofnąć. Agent pisze szkic."],
["Zwrot pieniędzy bez górnego limitu.", 2, "Nawet jako „za zgodą” potrzebuje limitu kwoty i drugiej osoby."],
["Oznaczenie oferty jako „do sprawdzenia”.", 0, "Odwracalne i bezpieczne."],
["Usunięcie kont, które model uznał za fałszywe.", 2, "Nieodwracalne i dotyka obcych osób. Agent może najwyżej przygotować listę."]
]}
```

## Dobra prośba o zgodę

```picker Porównaj
[["Zła", "<div class='cell bad'><b>„Agent chce wykonać send_message. Zezwolić?”</b></div><p class='note'>Do kogo? Co? Nie da się ocenić, więc ludzie klikają „Tak”.</p>"],
["Dobra", "<div class='cell ok'><b>„Wyślij do: Kuźnia Marek”</b><br>Treść: „Czy hełm jest dostępny w rozmiarze 60?”<br>[Wyślij] [Popraw] [Odrzuć]</div><p class='note'>Pełna treść, adresat i trzy wyjścia. „Popraw” jest najważniejsze, bo rzadko coś jest całkiem złe.</p>"]]
```

**Zatwierdzasz dokładnie to, co zostanie wykonane.** Jeśli agent po zgodzie może jeszcze zmienić treść, zgoda nic nie znaczy. Zapisz treść, pokaż ją i wykonaj **zapisaną** wersję.

## Uprawnienie w kodzie

```python Zgoda sprawdzana poza modelem
from dataclasses import dataclass

ALONE = {"search_listings", "get_listing"}
ASK = {"send_message"}

@dataclass(frozen=True)
class Action:
    name: str
    args: tuple

def decide(action: Action, approved: set[Action]) -> str:
    if action.name in ALONE:
        return "wykonaj"
    if action.name in ASK:
        return "wykonaj" if action in approved else "zapytaj"
    return "odmów"                       # wszystko, czego nie ma na liście

msg = Action("send_message", ("Marek", "Czy hełm jest dostępny?"))
changed = Action("send_message", ("Marek", "Kup teraz!"))
print(decide(msg, set()), decide(msg, {msg}), decide(changed, {msg}))
print(decide(Action("delete_listing", (7,)), set()))
```

<details><summary>Wynik</summary>

```text
zapytaj wykonaj zapytaj
odmów
```

Zmieniona treść wymaga nowej zgody, a nieznana akcja jest odrzucana. Domyślnie **nie**, a nie „tak”.
</details>

W prawdziwym systemie zgoda jest też jednorazowa, wygasa i wiadomo, kto jej udzielił.

## Gdy człowieka nie ma

Agent pyta o zgodę o 2 w nocy. Co wtedy?

- **Zapisz stan i czekaj.** Proces nie może wisieć w pamięci.
- **Brak odpowiedzi to nie zgoda.** Po czasie: odmowa albo przekazanie dalej.
- **Przed wykonaniem sprawdź ponownie**, czy stan się nie zmienił. Oferta mogła się sprzedać.

## Dziennik

Każda decyzja: kto (człowiek czy AI), co, kiedy, na jakiej podstawie, jaka wersja promptu. Przydaje się trzy razy: przy wyjaśnianiu pomyłki, w ewaluacji i w rozmowie z użytkownikiem, który pyta „dlaczego?”.

## 🎭 GearLoot

<div class="gl">

### Co już działa

```flow Kto decyduje o ofercie
in AI | jasny przypadek
wait Moderator | wątpliwość
pl Dziennik | oba przypadki
wait Moderator | może zmienić decyzję AI
```

| Akcja | Kto |
|---|---|
| Zatwierdzenie jasnej oferty | AI |
| Odrzucenie z powodem | AI, sprzedawca może poprawić |
| Wątpliwość | człowiek |
| Najpoważniejsza kategoria | zawsze człowiek |
| Usunięcie | AI nie ma takiej możliwości |

### Dlaczego odrzucenie wolno AI

Oferta wraca do szkicu i można ją wysłać ponownie. Skutek jest przykry, ale **odwracalny**. Gdyby odrzucenie usuwało ofertę, odpowiedź byłaby inna.

### Czego brakuje

Widoku: ile decyzji AI ludzie później zmienili. Rosnąca liczba to sygnał ostrzegawczy. Brak jakichkolwiek zmian też może nim być: może nikt nie sprawdza.

</div>

## Ćwiczenie: tabela i bramka

1. Wypisz 10 akcji asystenta zakupowego. Każdej przypisz: sam, za zgodą, nigdy. Dopisz powód.
2. Dodaj `decide` do swojej pętli agenta z `send_message` jako akcją za zgodą.
3. Pokaż pełną treść i trzy odpowiedzi: wyślij, popraw, odrzuć.
4. Testy: brak zgody, zgoda, zmiana treści po zgodzie, nieznana akcja.

**Gotowe, gdy:**
- żadna akcja z kolumny „za zgodą” nie wykona się, nawet gdy model napisze „użytkownik się zgodził”,
- po odrzuceniu agent wie o tym i proponuje coś innego,
- odpowiadasz na pytanie o maila do złego klienta w trzech zdaniach.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Dzielę akcje według odwracalności i skutku: agent robi sam, pyta o zgodę albo nie ma takiej możliwości. W moim marketplace AI zatwierdza jasne oferty, a wątpliwe oddaje moderatorowi. Zgodę sprawdza kod, a nie prompt”.

</div>

<details><summary>Agent wysłał maila do złego klienta. Jak temu zapobiec?</summary>

Wysyłka wymaga zgody na konkretnego adresata i treść. Lista dozwolonych adresatów wynika ze sprawy, a nie z tekstu od modelu. Do tego krótkie opóźnienie na cofnięcie i dziennik, żeby ustalić, dlaczego wybrał zły adres.
</details>

<details><summary>Kiedy usuniesz człowieka z pętli?</summary>

Gdy skutek jest odwracalny, a pomiar na dużej liczbie decyzji pokazuje, że człowiek prawie nigdy ich nie zmienia. Zostawiam wtedy losową próbkę do kontroli.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Odwracalność i skutek**, dopiero potem umiejętność.
- **Sam, za zgodą, nigdy.** Nieznane = nie.
- Zgoda dotyczy **dokładnej treści**.
- **Cisza to nie zgoda.**
- Za dużo pytań = klikanie bez czytania.
</details>

## 🎬 Film i źródła

<div data-yt="6t7YJcEFUIY" data-title="LangGraph interrupt: Making it easier to build human-in-the-loop agents" data-author="LangChain" data-min="8" data-watch="Dla pomysłu: proces zatrzymuje się i czeka na człowieka. Kod z filmu może być starszy; aktualny przykład jest w lekcji „LangGraph”."></div>

- [OWASP Top 10 dla LLM, wydanie 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/): „Excessive Agency”

**Dalej:** „Wielu agentów”.
