---
id: llm-stream
created: 2026-12-16
minutes: 45
---
## Po co?

Odpowiedź modelu trwa osiem sekund. Wersja A: kręcące się kółko i nagle cały tekst. Wersja B: pierwsze słowa po pół sekundzie. Czas końca jest ten sam, a odczucie zupełnie inne.

Tu wygrywasz z osobami, które znają tylko Pythona. **Interfejs do AI to Twoja przewaga.**

**Cel lekcji:** czat w Vue z płynnym tekstem i przyciskiem „Stop”, który naprawdę zatrzymuje model.

## Rozgrzewka

Użytkownik klika „Stop”, a Ty chowasz tekst przez `v-if`. Co dzieje się z modelem?

<details><summary>Odpowiedź</summary>

Pisze dalej, a Ty za to płacisz. Trzeba przerwać żądanie, a serwer musi to zauważyć i przerwać wywołanie modelu.
</details>

## Most z frontendu

| Znasz | Tutaj |
|---|---|
| `await res.json()` | `res.body.getReader()` i pętla |
| `AbortController` przy wyszukiwarce | przycisk „Stop” |
| WebSocket | SSE: prostsze, w jedną stronę |
| generator `function*` | `async def` z `yield` |

## Droga jednego słowa

```flow Dwa strumienie połączone serwerem
in Model | wysyła kawałki
pl FastAPI | yield
pl SSE | linia data i pusta linia
ok Vue | dopisuje do ref
```

**SSE** (Server-Sent Events) to zwykła odpowiedź HTTP, która się nie kończy. Każde zdarzenie to linia `data: …` i pusta linia.

> 📓 Narysuj drogę słowa, a pod spodem drogę sygnału „Stop” w drugą stronę.

## Serwer

Przykład używa udawanego modelu, więc uruchomisz go bez klucza.

```python sse.py
import asyncio, json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

async def fake_model():
    for word in "Mam dwa miecze do 200 zł.".split():
        await asyncio.sleep(0.3)
        yield word + " "

async def events():
    try:
        async for text in fake_model():
            data = json.dumps({"type": "text", "text": text}, ensure_ascii=False)
            yield f"data: {data}\n\n"
        yield 'data: {"type": "done"}\n\n'
    finally:
        print("koniec generatora")      # także po przerwaniu

@app.post("/chat")
async def chat() -> StreamingResponse:
    return StreamingResponse(events(), media_type="text/event-stream")
```

<details><summary>Co przychodzi i kiedy</summary>

```text
0.4s data: {"type": "text", "text": "Mam "}
0.7s data: {"type": "text", "text": "dwa "}
1.0s data: {"type": "text", "text": "miecze "}
1.3s data: {"type": "text", "text": "do "}
1.6s data: {"type": "text", "text": "200 "}
1.9s data: {"type": "text", "text": "zł. "}
1.9s data: {"type": "done"}
```
</details>

Z prawdziwym modelem zamieniasz `fake_model()` na wywołanie ze `stream=True` (OpenAI i GLM) albo `messages.stream(...)` (Claude).

## Przeglądarka

Wbudowany `EventSource` obsługuje tylko `GET`. Pytanie wysyłasz przez `POST`, więc czytasz strumień z `fetch`.

```ts Odczyt strumienia
async function readStream(
  url: string,
  signal: AbortSignal,
  onEvent: (e: { type: string; text?: string }) => void,
) {
  const res = await fetch(url, { method: 'POST', signal })
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += value
    const parts = buffer.split('\n\n')
    buffer = parts.pop()!                    // niepełne zdarzenie czeka
    for (const part of parts) onEvent(JSON.parse(part.slice('data: '.length)))
  }
}
```

**Po co `buffer`?** Sieć tnie dane w dowolnym miejscu. Jedno zdarzenie może przyjść w dwóch kawałkach, a dwa w jednym. Bez bufora `JSON.parse` czasem wybuchnie, zwykle dopiero na produkcji.

Przykład nie wysyła jeszcze pytania. W ćwiczeniu dodaj `body` z nagłówkiem `Content-Type` i model Pydantic po stronie serwera.

## „Stop”, które działa

```flow Sygnał wraca aż do modelu
wait Klik Stop | controller.abort()
pl Połączenie | zamknięte
pl FastAPI | przerywa generator
ok Model | koniec generowania i kosztu
```

Sprawdziłem to: udawany model miał wysłać 20 słów, klient rozłączył się po pierwszym i generator zatrzymał się na **1 z 20**.

Trzy warunki, żeby działało naprawdę:
- każdy krok jest asynchroniczny,
- klient modelu zamyka się razem z generatorem, np. przez `async with`,
- proxy po drodze nie zbiera odpowiedzi w całość.

Tekst, który już przyszedł, zostaw na ekranie i oznacz jako przerwany.

## Stany interfejsu

```picker Wybierz stan
[["Myśli", "<div class='cell in'><b>Pierwszy token jeszcze nie przyszedł</b></div><p class='note'>Modele myślące potrafią milczeć kilka sekund. Pokaż, że coś się dzieje, i od razu daj „Stop”.</p>"],
["Używa narzędzia", "<div class='cell pl'><b>„Szukam ofert: miecz do 200 zł”</b></div><p class='note'>Osobny typ zdarzenia. Buduje zaufanie, bo widać, skąd są dane.</p>"],
["Pisze", "<div class='cell ok'><b>Tekst rośnie</b></div><p class='note'>Nie przewijaj na siłę, gdy ktoś czyta wyżej. Czytnik ekranu: jeden komunikat na końcu, a nie po każdym słowie.</p>"],
["Błąd w połowie", "<div class='cell bad'><b>Status 200 już poszedł</b></div><p class='note'>Kodu HTTP nie zmienisz. Wyślij zdarzenie <code>{\"type\": \"error\"}</code>, zostaw tekst i pokaż „Ponów”.</p>"],
["Przerwane", "<div class='cell wait'><b>Użytkownik kliknął „Stop”</b></div><p class='note'>To nie błąd. <code>AbortError</code> obsłuż osobno.</p>"]]
```

## Pułapki

- **Markdown w trakcie pisania:** niedomknięte `**` i tabele migają. Renderuj co klatkę albo całymi akapitami.
- **HTML od modelu:** `v-html` bez czyszczenia to XSS. Model mógł przepisać złośliwy tekst z oferty.
- **JSON w strumieniu:** niepełnego nie sprawdzisz. Dane dla programu czytaj po zakończeniu.
- **nginx:** domyślnie buforuje odpowiedzi. Pomaga nagłówek `X-Accel-Buffering: no`.

## 🎭 GearLoot

<div class="gl">

### Gdzie ma sens

W asystencie zakupowym, bo ktoś czeka na odpowiedź. W moderacji **nie ma**: działa w tle, a werdykt jest potrzebny dopiero w całości.

### Dlaczego SSE

| Opcja | Ocena |
|---|---|
| **SSE przez `fetch`** | Wybrana. Zwykłe HTTP, działa z obecnym logowaniem i proxy. |
| WebSocket | Potrzebny przy ruchu w obie strony, np. głosie. Tu za dużo utrzymania. |
| Odpytywanie co sekundę | Proste, ale tekst skacze, a żądań jest dużo. |
| Cała odpowiedź naraz | Najprościej. Wystarczy, gdy trwa poniżej sekundy lub dwóch. |

### Co sprawdzić u siebie

Przed serwerem stoją nginx i tunel Cloudflare. Przetestuj strumień przez całą drogę, a nie tylko lokalnie.

</div>

## Ćwiczenie: czat w Vue

Napisz `useChat()` i prosty komponent na serwerze z tej lekcji.

Vite i FastAPI działają na różnych portach. Ustaw `server.proxy` w Vite, inaczej przeglądarka zablokuje odczyt (CORS).

1. Stany: `idle`, `thinking`, `writing`, `stopped`, `error`.
2. Przycisk „Stop” i ponowienie po błędzie.
3. Nowe pytanie przerywa poprzednie.
4. Odmontowanie komponentu też przerywa.

**Gotowe, gdy:**
- po „Stop” w logu serwera od razu widać `koniec generatora`,
- tekst sprzed przerwania zostaje,
- wyjątek rzucony w środku generatora pokazuje „Ponów”, a nie wieczne „pisze”,
- test karmi czytnik zdarzeniem pociętym na dwa kawałki.

<details><summary>Podpowiedź</summary>

Trzymaj `AbortController` poza stanem reaktywnym. Przemyśl, co się stanie, gdy stare żądanie odezwie się po rozpoczęciu nowego.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Strumieniuję odpowiedź przez SSE, bo użytkownik widzi pierwsze słowa od razu. Dbam o to, czego często brakuje: „Stop” przerywa też wywołanie modelu, błąd w połowie ma własne zdarzenie, a czytnik radzi sobie z pociętymi danymi. Tu łączę dziesięć lat frontendu z AI”.

</div>

<details><summary>Jak obsłużysz błąd po wysłaniu połowy odpowiedzi?</summary>

Status 200 już poszedł, więc wysyłam zdarzenie błędu w strumieniu. Interfejs zostawia tekst i pokazuje ponowienie. Brak zdarzenia `done` też traktuję jak błąd.
</details>

<details><summary>Co mierzysz?</summary>

Czas do pierwszego tokenu i czas całkowity, osobno. Pierwszy decyduje o odczuciu, drugi o koszcie i obciążeniu.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **SSE:** `data: …` i pusta linia, zwykłe HTTP.
- **Bufor**, bo sieć tnie gdzie chce.
- **Stop** musi dojść do modelu.
- **Błąd w połowie** to zdarzenie, nie status.
- **v-html** tylko po czyszczeniu.
</details>

## 🎬 Film i źródła

<div data-yt="xTTtqwGWemw" data-title="Streaming LLM Responses with FastAPI" data-author="Irtiza Hafiz" data-min="11" data-watch="Od 3:30 do 8:45: serwer bez strumienia i ze strumieniem. Autor używa LangChain, Ty go nie potrzebujesz. Przeglądarkę i przycisk „Stop” zrób według tej lekcji."></div>

- [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [MDN: czytanie strumieni](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)
- [Claude: streaming](https://platform.claude.com/docs/en/build-with-claude/streaming)

**Dalej:** „Obrazy na wejściu”.
