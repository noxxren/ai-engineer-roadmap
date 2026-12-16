---
id: llm-tools
created: 2026-12-16
minutes: 40
---
## Po co?

Klient pyta asystenta: „Macie miecz do 200 zł?”. Model nie zna Twojej bazy, więc zmyśli. Chyba że dasz mu funkcję, o którą może **poprosić**.

To najważniejszy klocek agentów. Reszta to pętla wokół niego.

**Cel lekcji:** model odpowiada na pytanie o oferty, korzystając z Twojej funkcji `search_listings`.

## Rozgrzewka

Kucharz nie wychodzi na salę. Pisze na kartce „stolik 4: sól”, a kelner przynosi. Kto tu jest modelem?

<details><summary>Odpowiedź</summary>

Kucharz. Model pisze tylko prośbę. Wykonuje ją kelner, czyli Twój kod, i może odmówić.
</details>

## Most z frontendu

| Znasz | Tutaj |
|---|---|
| komponent robi `emit('search', query)` | model zwraca prośbę o narzędzie |
| rodzic decyduje, co z tym zrobić | Twój kod wykonuje funkcję |
| `props` wracają w dół | wynik wraca do modelu |
| typy `defineEmits` | schemat narzędzia |

**Gdzie analogia się kończy:** to model decyduje, czy i kiedy „wyemitować zdarzenie”. Może też podać bezsensowne argumenty.

## Dwa żądania zamiast jednego

```flow Model prosi, kod wykonuje
in 1. Pytanie i lista narzędzi | do modelu
in 2. Model | search_listings, miecz, 200
glr 3. Twój kod | sprawdza i pyta bazę
in 4. Wynik | drugie żądanie
ok 5. Model | odpowiedź dla człowieka
```

**Model niczego nie uruchamia.** Nie ma dostępu do bazy ani sieci. Każdą akcję wykonujesz Ty, więc możesz ją sprawdzić, ograniczyć i zapisać.

> 📓 Narysuj pięć kroków. Zaznacz, gdzie sprawdzasz uprawnienia.

## Definicja narzędzia

```python Funkcja i jej opis
LISTINGS = [{"title": "Miecz LARP", "price": 120},
            {"title": "Miecz stalowy", "price": 900}]

def search_listings(query: str, max_price: int | None = None) -> list[dict]:
    return [x for x in LISTINGS
            if query.lower() in x["title"].lower()
            and (max_price is None or x["price"] <= max_price)]

TOOLS = [{
    "type": "function",
    "function": {
        "name": "search_listings",
        "description": "Szuka opublikowanych ofert po tytule. "
                       "Używaj zawsze, gdy pytanie dotyczy dostępności lub ceny.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Jedno słowo, np. miecz"},
                "max_price": {"type": "integer", "description": "Najwyższa cena w zł"},
            },
            "required": ["query"],
        },
    },
}]
```

Opis czyta **model**. To on decyduje na jego podstawie, więc napisz, co funkcja robi, kiedy jej użyć i czego nie umie.

## Cała wymiana

```python Prośba, wykonanie, odpowiedź
import json, os
from openai import OpenAI

client = OpenAI(api_key=os.environ["ZAI_API_KEY"],
                base_url="https://api.z.ai/api/paas/v4")

messages = [{"role": "user", "content": "Macie miecz do 200 zł?"}]
res = client.chat.completions.create(
    model="glm-5.3-flash", messages=messages, tools=TOOLS)

msg = res.choices[0].message
call = msg.tool_calls[0]
print(res.choices[0].finish_reason, call.function.name, call.function.arguments)

args = json.loads(call.function.arguments)
result = search_listings(**args)

messages.append(msg)                                   # prośba modelu
messages.append({                                      # i nasz wynik
    "role": "tool",
    "tool_call_id": call.id,
    "content": json.dumps(result, ensure_ascii=False),
})
res = client.chat.completions.create(
    model="glm-5.3-flash", messages=messages, tools=TOOLS)
print(res.choices[0].message.content)
```

<details><summary>Wynik</summary>

```text
tool_calls search_listings {"query": "miecz", "max_price": 200}
Mam jeden: Miecz LARP
```

Odpowiedzi dał serwer zastępczy, który udaje model. Prawdziwy model odpowie innymi słowami.
</details>

Wynik wraca z tym samym `id`, co prośba. Model może poprosić o kilka rzeczy naraz i musi wiedzieć, co jest czym.

W Claude zamiast roli `tool` odsyłasz blok `tool_result` w wiadomości `user`. Zasada jest identyczna.

## Argumenty od modelu to obce dane

```picker Co może pójść źle?
[["Zły typ", "<div class='cell bad'><b><code>max_price: \"tanio\"</code></b></div><p class='note'>Sprawdź przez Pydantic. Błąd odeślij modelowi jako wynik, żeby mógł poprawić prośbę.</p>"],
["Brak wyników", "<div class='cell wait'><b><code>[]</code></b></div><p class='note'>Odeślij wyraźnie: „Brak ofert dla: miecz do 200 zł”. Pusta lista zachęca do zmyślania.</p>"],
["Za dużo wyników", "<div class='cell wait'><b>500 ofert</b></div><p class='note'>Zwróć 10 i informację o łącznej liczbie. Każdy token wyniku kosztuje.</p>"],
["Pętla", "<div class='cell bad'><b>Model prosi w kółko o to samo</b></div><p class='note'>Limit kroków, np. 5. Potem odpowiedź z tym, co jest.</p>"],
["Cudzy zasób", "<div class='cell bad'><b><code>user_id: 7</code></b></div><p class='note'>Tożsamość bierz z sesji, nigdy z argumentów modelu.</p>"]]
```

**Błąd narzędzia odsyłaj jako tekst**, a nie wyjątek. Model często sam znajdzie inną drogę.

## Dobre narzędzie

```quiz Dobry projekt narzędzia?
{"options": ["Dobry", "Zły"], "questions": [
["`run_sql(query)` z pełnym dostępem do bazy.", 1, "Model wykona wszystko, także to, o co poprosi go atakujący."],
["`search_listings(query, max_price)`, tylko odczyt.", 0, "Wąskie, bezpieczne i zrozumiałe."],
["Trzydzieści narzędzi na start.", 1, "Opisy zajmują kontekst, a wybór się psuje. Zacznij od kilku."],
["`delete_listing(id)` wykonywane od razu.", 1, "Akcję nieodwracalną zatwierdza człowiek."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Asystent zakupowy z jednym narzędziem tylko do odczytu.

```flow Asystent zakupowy
wait Kupujący | „coś na wikinga do 300 zł”
in Model | prosi o wyszukanie
glr API GearLoot | opublikowane oferty
ok Odpowiedź | z linkami do prawdziwych ofert
```

### Czego dziś brakuje

Publiczna lista ofert zwraca najnowsze 50 i **nie przyjmuje zapytania tekstowego**. Najpierw trzeba więc dodać wyszukiwanie w API. Wyszukiwanie po znaczeniu, np. „coś na wikinga”, to temat etapu RAG.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Wszystkie oferty w prompcie | Drogie, wolne i szybko nieaktualne. |
| Bezpośredni dostęp do bazy | Omija uprawnienia i filtr „tylko opublikowane”. |
| Zwykłe filtry bez AI | Uczciwa konkurencja. Asystent musi pokazać, że znajduje lepiej. |

</div>

## Ćwiczenie: pętla z narzędziem

Rozbuduj przykład do działającego asystenta.

1. Pętla: dopóki model prosi o narzędzia, wykonuj je. Limit 5 kroków.
2. Argumenty sprawdzaj modelem Pydantic, a błąd odsyłaj modelowi.
3. Drugie narzędzie: `get_listing(id)`.
4. Test z atrapą modelu, która za pierwszym razem podaje zły typ.

**Gotowe, gdy:**
- pytanie „cześć” nie uruchamia żadnego narzędzia,
- „miecz za 5 zł” daje uczciwe „nie mamy”, bez zmyślonej oferty,
- nieznana nazwa narzędzia nie wywraca programu,
- umiesz powiedzieć, gdzie sprawdzisz uprawnienia kupującego.

<details><summary>Podpowiedź</summary>

Słownik `{"search_listings": search_listings}` zastąpi serię `if`. Co zwrócisz, gdy klucza nie ma?
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Przy tool use model tylko prosi o funkcję, a wykonuje ją mój kod. Dzięki temu sprawdzam argumenty i uprawnienia w jednym miejscu. Daję wąskie narzędzia, najlepiej tylko do odczytu, i limit kroków. Błąd odsyłam modelowi jako wynik, żeby mógł się poprawić”.

</div>

<details><summary>Czym tool use różni się od structured outputs?</summary>

Structured outputs ustala kształt **końcowej** odpowiedzi. Tool use pozwala modelowi zdobyć dane albo wykonać akcję w trakcie. Oba opierają się na schemacie.
</details>

<details><summary>Model nie używa narzędzia, choć powinien. Co robisz?</summary>

Poprawiam opis: kiedy użyć, z przykładem. Sprawdzam, czy dwa narzędzia się nie pokrywają. Potem mierzę na zestawie pytań.
</details>

<details><summary>Kiedy narzędzie to przesada?</summary>

Gdy zawsze potrzebuję tych samych danych. Wtedy pobieram je kodem i wkładam do promptu: jedno wywołanie mniej i pełna przewidywalność.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Model prosi, kod wykonuje.**
- Opis narzędzia to prompt: co, kiedy, czego nie.
- Argumenty modelu = obce dane.
- Błąd wraca do modelu jako tekst.
- Limit kroków zawsze.
</details>

## 🎬 Film i źródła

<div data-yt="h8gMhXYAv1k" data-title="What is Tool Calling? Connecting LLMs to Your Data" data-author="IBM Technology" data-min="5" data-watch="Całość jako powtórka schematu z pięciu kroków."></div>

- [Claude: tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Z.ai: function calling](https://docs.z.ai/guides/capabilities/function-calling)

**Dalej:** „Streaming do interfejsu”.
