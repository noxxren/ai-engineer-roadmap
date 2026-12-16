---
id: llm-struct
created: 2026-12-16
minutes: 35
---
## Po co?

Parser w n8n szuka werdyktu pod pięcioma nazwami: `verdict`, `decision`, `status`, `answer`, `werdykt`. Potem zamienia `accept`, `yes` i `accepted` na `approve`. Ktoś musiał te przypadki najpierw zobaczyć na żywo.

Da się inaczej: **umówić się z modelem na kształt odpowiedzi** i pilnować umowy.

**Cel lekcji:** znika kod zgadujący nazwy pól, a Ty wiesz, jaką gwarancję naprawdę daje API.

## Rozgrzewka

Formularz ma pole „Kraj” jako zwykły tekst. Dostajesz „Polska”, „PL”, „polska ”. Jak to naprawisz?

<details><summary>Odpowiedź</summary>

Lista wyboru zamiast dowolnego tekstu. Structured outputs to taki `select` dla modelu: nie poprawiasz odpowiedzi, tylko ograniczasz możliwości.
</details>

## Trzy poziomy umowy

```picker Wybierz poziom
[["1. Prośba w prompcie", "<div class='cell bad'><b>„Zwróć tylko JSON”</b>Zwykle działa.</div><p class='note'>Bywa, że model doda „Oto wynik:” albo znaczniki bloku kodu. Żadnej gwarancji.</p>"],
["2. Tryb JSON", "<div class='cell wait'><b><code>response_format: json_object</code></b>Odpowiedź ma być poprawnym JSON-em.</div><p class='note'>Nazwy pól i wartości nadal wybiera model. <code>{\"answer\": \"accept\"}</code> to poprawny JSON.</p>"],
["3. Schemat", "<div class='cell ok'><b>Podajesz JSON Schema</b>API nie pozwala wygenerować niczego spoza schematu.</div><p class='note'>Nazwy pól i listy wartości są pewne. Prawda nadal nie.</p>"]]
```

> 📓 Narysuj trzy poziomy i dopisz, co każdy gwarantuje.

## Jak działa wymuszenie?

Z lekcji „Jak działa LLM” wiesz, że model wybiera token z listy kandydatów. Schemat **skreśla niedozwolonych przed wyborem**.

```flow Po tekście {"verdict": "
in Kandydaci | approve, accept, tak, ok
pl Schemat | zostaw tylko dozwolone
ok Zostaje | approve, reject, escalate
```

Dlatego to pewniejsze niż prośba. Model nie „stara się” trzymać formatu, tylko nie może inaczej.

## Claude: schemat z Pydantic

```python Schemat wymuszony przez API
from typing import Literal
import anthropic
from pydantic import BaseModel

class Verdict(BaseModel):
    verdict: Literal["approve", "reject", "escalate"]
    reason: str

client = anthropic.Anthropic()
res = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=2000,
    messages=[{"role": "user", "content": "Oceń ofertę: miecz LARP, tępy"}],
    output_format=Verdict,
)
print(res.stop_reason, res.parsed_output)
```

SDK zamienia klasę na JSON Schema, wysyła ją i sprawdza odpowiedź. Dostajesz obiekt `Verdict`, a nie tekst.

## GLM: tryb JSON i własna kontrola

Dokumentacja GLM-5.3-Flash pokazuje tylko `json_object` (stan na 16.12.2026). Kształtu pilnujesz więc po swojej stronie.

```python JSON i walidacja
import os
from openai import OpenAI
from pydantic import ValidationError          # Verdict: z poprzedniej karty

client = OpenAI(api_key=os.environ["ZAI_API_KEY"],
                base_url="https://api.z.ai/api/paas/v4")
messages = [{"role": "system", "content": "Zwróć JSON: verdict (approve, reject, escalate) i reason."},
            {"role": "user", "content": "Miecz LARP, tępy"}]

res = client.chat.completions.create(
    model="glm-5.3-flash",
    response_format={"type": "json_object"},
    messages=messages,
)
choice = res.choices[0]
try:
    if choice.finish_reason != "stop":
        raise ValueError(choice.finish_reason)
    verdict = Verdict.model_validate_json(choice.message.content)
except (ValidationError, ValueError) as e:
    verdict = Verdict(verdict="escalate", reason=f"Zła odpowiedź: {e}"[:1000])
```

Oba przykłady uruchomiłem na serwerze zastępczym, żeby sprawdzić kształt żądań i parsowanie. Jakość odpowiedzi ocenisz na prawdziwym modelu.

## Gwarancja i jej granice

```quiz Czy schemat przed tym chroni?
{"options": ["Chroni", "Nie chroni"], "questions": [
["Model zwraca `accept` zamiast `approve`.", 0, "Wartości spoza listy nie da się wygenerować."],
["Odpowiedź ucięta przez limit tokenów.", 1, "Zostaje pół JSON-a. Sprawdź powód zakończenia."],
["Model odmawia odpowiedzi.", 1, "Odmowa nie musi pasować do schematu."],
["Zatwierdzenie zakazanego przedmiotu.", 1, "Kształt jest poprawny, decyzja nie. To zadanie ewaluacji."],
["Powód dłuższy niż 1000 znaków.", 1, "Claude nie wymusza `maxLength`. SDK usuwa je ze schematu i sprawdza dopiero po odpowiedzi."]
]}
```

## Gdy odpowiedź nie pasuje

```flow Decyzja po błędzie
bad Zła odpowiedź | zapisz surowy tekst
pl Pierwszy raz? | jedno ponowienie z opisem błędu
wait Znów źle | człowiek
```

| Reakcja | Kiedy |
|---|---|
| Eskalacja | Domyślnie. Najbezpieczniej. |
| Jedno ponowienie | Gdy błędy są rzadkie, a człowiek drogi. Zawsze z limitem. |
| Naprawa kodem | Tylko format, np. obcięcie znaczników. Nigdy znaczenie. |

Zamiana `accept` na `approve` wygląda niewinnie, ale zmienia **decyzję**, której model nie podjął według umowy.

## Dobry schemat

- **`Literal` zamiast `str`** wszędzie, gdzie lista jest zamknięta.
- **Powód przed werdyktem?** Model pisze po kolei, więc powód na początku może poprawić decyzję w modelach bez myślenia. Zmierz, zamiast zakładać.
- **Opisy pól** w `Field(description=…)` to też część promptu.
- **Płasko i krótko.** Zagnieżdżenia i opcjonalne pola dodają miejsc na błąd.

## 🎭 GearLoot

<div class="gl">

### Dziś

Workflow ma już poziom 2: wysyła `response_format: json_object`. Właśnie dlatego parser musi zgadywać nazwy, bo ten tryb ich nie gwarantuje.

### Co wdrożyć

```flow Docelowo
in GLM | json_object
glr Pydantic | dokładnie verdict i reason
ok API | werdykt
wait Niezgodne | człowiek, z surową odpowiedzią
```

Pięć nazw i lista synonimów znikają. Jeśli po tej zmianie eskalacji przybędzie, to znak, żeby poprawić prompt, a nie parser.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Zostawić zgadywanie | Ukrywa problem i zmienia znaczenie. |
| Zmienić dostawcę dla samego schematu | Dopiero gdy pomiar pokaże, że błędów formatu jest dużo. |
| Wyrażenia regularne na tekście | Pękną przy pierwszej zmianie stylu odpowiedzi. |

</div>

## Ćwiczenie: koniec zgadywania

W projekcie moderatora połącz wywołanie modelu z `Verdict`.

1. Funkcja `assess(listing) -> Verdict`, która nigdy nie rzuca wyjątku.
2. Surowa odpowiedź i powód zakończenia trafiają do logu.
3. Test z atrapą modelu dla: poprawnej odpowiedzi, złej nazwy pola, uciętego JSON-a i odmowy.

**Gotowe, gdy:**
- w kodzie nie ma ani jednego synonimu,
- trzy złe przypadki kończą się eskalacją z **różnymi** powodami,
- umiesz powiedzieć, co zmienisz po przejściu na model ze schematem.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Rozróżniam trzy poziomy: prośbę w prompcie, tryb JSON i schemat wymuszony przez API. Mój dostawca oferuje tylko tryb JSON, więc kształt sprawdzam przez Pydantic. Niezgodna odpowiedź idzie do człowieka, bo zgadywanie synonimów zmienia decyzję modelu”.

</div>

<details><summary>Czy schemat może pogorszyć odpowiedzi?</summary>

Może, jeśli zmusza model do wyboru bez miejsca na wątpliwość albo na uzasadnienie. Dlatego mam wartość `escalate` i porównuję wyniki na stałym zbiorze.
</details>

<details><summary>Skoro API gwarantuje schemat, po co Pydantic?</summary>

Ucięcia, odmowy, reguły spoza schematu i zmiana dostawcy. Do tego jeden typ w całym programie.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Prośba** nic nie gwarantuje, **tryb JSON** składnię, **schemat** kształt.
- Żaden z nich nie gwarantuje **prawdy**.
- Naprawiaj format, nigdy znaczenie.
- Najpierw powód zakończenia, potem treść.
</details>

## 🎬 Film i źródła

<div data-yt="xpvFinvqRCA" data-title="Structured Output from LLMs: Grammars, Regex, and State Machines" data-author="Efficient NLP" data-min="17" data-watch="Dla ciekawych, jak działa wymuszenie od środka. Na rozmowę wystarczy Ci karta „Jak działa wymuszenie?”."></div>

- [Claude: structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Z.ai: structured output](https://docs.z.ai/guides/capabilities/struct-output)

**Dalej:** „Tool use”.
