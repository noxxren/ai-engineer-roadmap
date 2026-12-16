---
id: llm-api
created: 2026-12-16
minutes: 40
---
## Po co?

W n8n wywołanie modelu to węzeł z formularzem. Gdy coś nie działa, nie widać dlaczego: ucięta odpowiedź, zły model czy filtr dostawcy?

W kodzie widzisz wszystko. To jedno żądanie HTTP, które umiesz już czytać.

**Cel lekcji:** czat w terminalu, który pamięta rozmowę i pokazuje zużycie tokenów.

## Rozgrzewka

Piszesz do modelu: „Mam na imię Ola”. W drugim żądaniu pytasz: „Jak mam na imię?”. Co odpowie?

<details><summary>Odpowiedź</summary>

Że nie wie. API jest **bezstanowe**, jak zwykły REST. Pamięć czatu to Twoja tablica wiadomości wysyłana za każdym razem od nowa.
</details>

## Most z frontendu

| Znasz | Tutaj |
|---|---|
| `axios.post(url, body)` | `client.chat.completions.create(...)` |
| stan w Pinia | lista `messages` |
| `res.status` | `finish_reason` |
| limit paczki JS | limit tokenów |

**Gdzie analogia się kończy:** ten sam `body` może dać inną odpowiedź.

## Trzy role

```flow Lista wiadomości w jednym żądaniu
pl system | zasady od Ciebie
wait user | człowiek albo dane
in assistant | wcześniejsze odpowiedzi modelu
wait user | nowe pytanie
```

- **system:** rola i zasady. Pisze je programista.
- **user:** pytanie użytkownika lub dane do oceny.
- **assistant:** to, co model powiedział wcześniej. Wstawiasz to Ty, więc możesz też historię skrócić.

> 📓 Narysuj rozmowę z dwóch tur i zaznacz, co wysyłasz w drugim żądaniu.

## Pierwsze wywołanie

GearLoot używa GLM. Jego API ma kształt znany z OpenAI, więc działa z biblioteką `openai`.

```python api1.py
import os
from openai import OpenAI            # uv add openai

client = OpenAI(
    api_key=os.environ["ZAI_API_KEY"],
    base_url="https://api.z.ai/api/paas/v4",
)

def ask(messages: list[dict]) -> str:
    res = client.chat.completions.create(
        model="glm-5.3-flash",
        messages=messages,
        max_tokens=2000,
    )
    choice = res.choices[0]
    print(choice.finish_reason, res.usage.prompt_tokens, res.usage.completion_tokens)
    return choice.message.content

print(ask([{"role": "user", "content": "Mam na imię Ola."}]))
print(ask([{"role": "user", "content": "Jak mam na imię?"}]))      # nie wie
print(ask([
    {"role": "user", "content": "Mam na imię Ola."},
    {"role": "assistant", "content": "Cześć, Ola!"},
    {"role": "user", "content": "Jak mam na imię?"},               # wie
]))
```

Kod sprawdziłem na serwerze zastępczym, bez płatnego klucza. Treść odpowiedzi i liczby tokenów zobaczysz dopiero u siebie.

**Klucz** trzymaj w zmiennej środowiskowej. Nigdy w kodzie ani we froncie.

## Ten sam pomysł w Claude

```python Claude, oficjalne SDK
import anthropic                     # uv add anthropic

client = anthropic.Anthropic()       # klucz z ANTHROPIC_API_KEY

res = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=2000,
    system="Odpowiadasz krótko po polsku.",
    messages=[{"role": "user", "content": "Co to jest kolczuga?"}],
)
for block in res.content:
    if block.type == "text":
        print(block.text)
print(res.stop_reason, res.usage.input_tokens, res.usage.output_tokens)
```

| | GLM (kształt OpenAI) | Claude |
|---|---|---|
| Zasady | wiadomość `system` | osobne pole `system` |
| Odpowiedź | jeden tekst | lista bloków |
| Dlaczego koniec | `finish_reason` | `stop_reason` |
| Tokeny | `prompt_tokens` | `input_tokens` |

Pojęcia są te same. Na rozmowie mów o pojęciach, a nie o nazwach pól.

## Dlaczego model skończył?

To pole sprawdzaj **przed** czytaniem treści.

```picker Powód zakończenia
[["Koniec", "<div class='cell ok'><b><code>stop</code> albo <code>end_turn</code></b>Model uznał odpowiedź za pełną.</div>"],
["Limit tokenów", "<div class='cell bad'><b><code>length</code> albo <code>max_tokens</code></b>Tekst ucięty w połowie. JSON będzie niepoprawny.</div><p class='note'>Modele myślące zużywają limit także na myślenie. Przy zbyt małym limicie treść może być pusta.</p>"],
["Narzędzie", "<div class='cell in'><b><code>tool_calls</code> albo <code>tool_use</code></b>Model prosi o uruchomienie funkcji.</div><p class='note'>Temat lekcji „Tool use”.</p>"],
["Odmowa", "<div class='cell wait'><b><code>sensitive</code> albo <code>refusal</code></b>Filtr bezpieczeństwa.</div><p class='note'>To normalna ścieżka, a nie awaria. W moderacji: do człowieka.</p>"]]
```

## Parametry, które warto znać

| Parametr | Co robi | Uwaga |
|---|---|---|
| `model` | Wybór modelu | Trzymaj w konfiguracji i zapisuj przy wyniku |
| `max_tokens` | Twardy limit odpowiedzi | To nie prośba o zwięzłość. O nią proś w prompcie. |
| `temperature` | Losowość | Niektóre modele jej nie przyjmują |
| myślenie, `effort` | Ile model rozważa przed odpowiedzią | Więcej jakości, czasu i kosztu |

GLM-5.3-Flash ma myślenie zawsze włączone. Dostajesz więc rachunek także za tokeny, których nie pokazujesz użytkownikowi.

## 🎭 GearLoot

<div class="gl">

### Dziś

Węzeł HTTP w n8n wysyła `model`, `response_format` i dwie wiadomości. Nie ustawia `max_tokens`, a parser nie sprawdza `finish_reason`. Ucięta odpowiedź kończy jako „Nieoczekiwany format” i trafia do człowieka. Bezpiecznie, ale bez prawdziwej przyczyny.

### Co wdrożyć

Wywołanie z kodu i zapis przy każdym werdykcie:

```flow Co zapisać oprócz werdyktu
in Model | nazwa
+ in Tokeny | wejście i wyjście
+ pl Czas | w milisekundach
+ pl Powód końca | stop, length, sensitive
+ glr Wersja promptu | numer
```

Bez tych pól nie porównasz modeli ani nie policzysz kosztu.

</div>

## Ćwiczenie: czat w terminalu

Napisz `chat.py`:

1. Pętla: pytanie, odpowiedź, tokeny tej tury i suma.
2. Własny `system`, np. doradca od rekwizytów LARP.
3. Komenda `/reset` czyści historię, ale zostawia zasady.
4. Komunikat, gdy odpowiedź została ucięta.

**Gotowe, gdy:**
- model pamięta imię z pierwszej tury, a po `/reset` już nie,
- widzisz, że tokeny wejścia rosną z każdą turą, i umiesz powiedzieć dlaczego,
- `max_tokens=5` wywołuje Twój komunikat, a nie wyjątek.

<details><summary>Podpowiedź</summary>

Odpowiedź modelu też musi trafić na listę. Co się stanie, gdy dodasz pytanie, a wywołanie rzuci wyjątek?
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Wywołanie modelu to bezstanowe żądanie: wysyłam zasady, całą historię i nowe pytanie. Przed użyciem treści sprawdzam powód zakończenia, bo odpowiedź mogła zostać ucięta. Przy każdym wyniku chcę mieć model, wersję promptu i tokeny”.

</div>

<details><summary>Rozmowa rośnie i kosztuje coraz więcej. Co robisz?</summary>

Ucinam najstarsze tury, streszczam je albo trzymam ważne fakty osobno. Zasady zostają zawsze. Stały początek pomaga też trafiać w cache.
</details>

<details><summary>Dlaczego nie wołać modelu prosto z Vue?</summary>

Klucz byłby widoczny w przeglądarce i każdy mógłby go użyć na mój koszt. Serwer pilnuje klucza, limitów i dziennika.
</details>

<details><summary>Jak ułatwić sobie zmianę dostawcy?</summary>

Własna mała funkcja `assess(listing) -> Verdict` i reszta kodu zna tylko ją. Nazwa modelu w konfiguracji. Przed zmianą porównuję wyniki na stałym zbiorze.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Bezstanowe:** historię wysyłasz za każdym razem od nowa.
- **system** zasady, **user** dane, **assistant** odpowiedzi.
- **Powód końca** sprawdzasz przed treścią.
- **max_tokens** ucina, a nie skraca.
- Zapisuj: model, tokeny, czas, wersję promptu.
</details>

## 🎬 Film i źródła

Nie znalazłem krótkiego filmu, który pokazuje aktualne wersje tych bibliotek. Lepiej zacząć od dokumentacji.

- [Z.ai: chat completion](https://docs.z.ai/api-reference/llm/chat-completion)
- [Claude API: pierwsze kroki](https://platform.claude.com/docs/en/get-started)
- [Z.ai: zasady abonamentu](https://docs.z.ai/devpack/usage-policy)

**Dalej:** „Prompt engineering”.
