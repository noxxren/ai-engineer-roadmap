---
id: be-http
created: 2026-12-16
minutes: 30
---
## Po co?

Model ocenia ofertę przez kilka sekund. W tym czasie moderator ją odrzuca. Potem przychodzi spóźnione „zatwierdź” od AI. Co ma odpowiedzieć serwer?

Na frontendzie przychodziły gotowe odpowiedzi. Teraz **Ty ustalasz kontrakt**: co wolno wysłać, co wróci i co się stanie przy powtórce.

**Cel lekcji:** dobierasz kod statusu z uzasadnieniem i tłumaczysz, dlaczego spóźniony werdykt dostaje 409.

## Rozgrzewka

Klikasz „Zapłać”. Serwer pobiera pieniądze, ale odpowiedź ginie w sieci. Twój kod w axios ponawia żądanie. Co się stanie?

<details><summary>Odpowiedź</summary>

Bez zabezpieczenia klient zapłaci dwa razy. Klient nie potrafi odróżnić „nie doszło” od „doszło, ale odpowiedź zginęła”. Dlatego to serwer musi umieć rozpoznać powtórkę.
</details>

## Most z frontendu

| Jako klient | Jako serwer |
|---|---|
| `if (err.response.status === 409)` | Decydujesz, kiedy wysłać 409 |
| Pokazujesz komunikat błędu | Ustalasz stały `code`, po którym klient rozpozna błąd |
| Walidujesz formularz dla wygody | Walidujesz wszystko dla bezpieczeństwa |
| Ponawiasz po błędzie sieci | Pilnujesz, żeby ponowienie nie szkodziło |

**Gdzie analogia się kończy:** walidację w przeglądarce każdy może ominąć jednym `curl`.

## Droga żądania

```flow Każdy krok może zakończyć żądanie
in Żądanie | metoda, ścieżka, nagłówki, body
pl Kto to? | 401
pl Czy wolno? | 403
pl Czy dane są poprawne? | 400 lub 422

pl Czy zasób istnieje? | 404
pl Czy stan pozwala? | 409
ok Zmiana w bazie | 200 lub 201
```

Im wcześniej odrzucisz złe żądanie, tym mniej pracy wykona serwer. Najdroższe kroki, czyli baza i model, idą na końcu.

> 📓 Narysuj sześć kroków i dopisz kod przy każdym.

## Który kod statusu?

Pierwsza cyfra mówi, **czyja to wina**: 4xx klienta, 5xx serwera. Od tego zależy, czy ponowienie ma sens.

```quiz Dobierz kod
{"options": ["400/422", "401", "403", "409", "429", "500"], "questions": [
["Brakuje pola `verdict`.", 0, "Złe dane. FastAPI zwraca 422, GearLoot 400. Ważne, żeby w jednym API było zawsze tak samo."],
["Nie ma nagłówka z kluczem.", 1, "Serwer nie wie, kim jesteś."],
["Moderator próbuje zarządzać kontami innych moderatorów.", 2, "Serwer wie, kim jesteś, ale nie masz prawa."],
["Oferta została już oceniona przez człowieka.", 3, "Żądanie jest poprawne, lecz kłóci się z aktualnym stanem."],
["Serwis wysłał 200 żądań w minutę.", 4, "Limit zapytań. Ponów później, najlepiej po czasie z nagłówka `Retry-After`."],
["Baza nie odpowiada.", 5, "Wina serwera. Klient nic nie poprawi."]
]}
```

## Idempotencja

**Idempotentne** żądanie można powtórzyć, a stan serwera będzie taki sam jak po pierwszym.

| Metoda | Idempotentna? | Dlaczego |
|---|---|---|
| `GET` | tak | Niczego nie zmienia |
| `PUT` | tak | „Ustaw taki stan” |
| `DELETE` | tak | Drugi raz nie ma czego usuwać, choć odpowiedź może być 404 |
| `POST` | **nie** | „Dodaj kolejny” |

```picker Jak zabezpieczyć POST?
[["Klucz idempotencji", "<div class='cell ok'><b>Klient wysyła unikalny klucz</b>Serwer zapamiętuje wynik. Drugie żądanie z tym kluczem dostaje zapisaną odpowiedź.</div><p class='note'>Typowe dla płatności. Klucz musi powstać raz, przed pierwszą próbą.</p>"],
["Warunek na stan", "<div class='cell ok'><b>Zmień tylko, gdy stan jest oczekiwany</b>Druga próba trafia na zmieniony stan i dostaje 409.</div><p class='note'>Tak działa werdykt w GearLoot.</p>"],
["Unikalny indeks", "<div class='cell ok'><b>Baza odrzuca duplikat</b>Działa też przy dwóch serwerach naraz.</div><p class='note'>Najpewniejsze, gdy duplikat da się opisać kolumnami.</p>"]]
```

## Format błędów

Klient potrzebuje dwóch rzeczy: stałego kodu dla programu i tekstu dla człowieka.

```json Błąd w GearLoot
{
  "success": false,
  "error": {
    "code": "code.LISTING_ALREADY_MODERATED",
    "message": "errors.LISTING_ALREADY_MODERATED"
  }
}
```

`message` to klucz tłumaczenia, więc frontend sam wybiera język. Nie wysyłaj klientowi treści wyjątku ani zapytania SQL: to podpowiedź dla atakującego.

## 🎭 GearLoot

<div class="gl">

### Co już działa

`POST /api/backoffice/ai-moderation/:id/verdict` sprawdza po kolei klucz AI, schemat Zod i stan oferty. Błąd domenowy zamienia na status jedno miejsce: `apps/server/src/helper/helper.ts`.

```flow Spóźniony werdykt
in AI | „zatwierdź”
pl API | stan: już oceniona
bad 409 | LISTING_ALREADY_MODERATED
wait Człowiek | jego decyzja zostaje
```

### Dlaczego 409

| Opcja | Ocena |
|---|---|
| **409** | Wybrana. Mówi: „żądanie poprawne, ale stan się zmienił”. |
| 200 i ciche pominięcie | Automat myślałby, że werdykt działa. |
| 400 | Sugeruje złe dane, a dane są dobre. |
| Nadpisanie | Maszyna wygrałaby z człowiekiem. |

### Co daje przy powtórce

Workflow zatwierdza ofertę, ale odpowiedź ginie. Druga próba dostaje 409, więc **nie ma podwójnego skutku**.

Wyjątek: `escalate` nie zmienia stanu oferty, a każde wywołanie dopisuje wiersz do dziennika. Powtórzona eskalacja zostawi więc dwa wpisy.

### Do przemyślenia

Czy powtórzony `approve` powinien dostać 409, czy 200 z informacją „już zrobione”? Obie odpowiedzi da się obronić.

</div>

## Ćwiczenie: kontrakt na kartce

Zaprojektuj `POST /listings/{id}/report`, czyli zgłoszenie oferty przez użytkownika. Bez kodu.

1. Body i zasady dla każdego pola.
2. Tabela: sytuacja, status, `code`.
3. Co się stanie, gdy ta sama osoba zgłosi ofertę drugi raz?

**Gotowe, gdy:**
- masz co najmniej pięć sytuacji z innym kodem,
- umiesz uzasadnić wybór 200 albo 409 przy powtórce,
- wiesz, który mechanizm chroni przed dwoma zgłoszeniami w tej samej chwili.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „W moim marketplace AI i człowiek moderują te same oferty. Werdykt AI idzie zwykłym POST-em. Jeśli człowiek zdążył pierwszy, API zwraca 409 i niczego nie nadpisuje. Dzięki temu powtórzone „zatwierdź” albo „odrzuć” nie zadziała drugi raz. Wyjątkiem jest eskalacja, bo powtórka dopisze drugi wpis do dziennika”.

</div>

<details><summary>Czym różni się 401 od 403?</summary>

401: nie wiem, kim jesteś. 403: wiem, ale nie masz prawa. Przy 401 pomaga zalogowanie, przy 403 nie.
</details>

<details><summary>Kiedy klient powinien ponowić żądanie?</summary>

Po błędzie sieci, 429 i większości 5xx, z rosnącą przerwą i limitem prób. Po 400, 401, 403 i 422 ponowienie nic nie da. Przy POST upewniam się najpierw, że powtórka jest bezpieczna.
</details>

<details><summary>Czy DELETE, który za drugim razem zwraca 404, jest idempotentny?</summary>

Tak. Idempotencja dotyczy stanu serwera, a nie treści odpowiedzi.
</details>

## Sprawdź się

<details><summary>1. API zwraca 200 z polem <code>success: false</code>. Co tracisz?</summary>

Monitoring, biblioteki i pośrednicy uznają to za sukces. Nie zadziała automatyczne ponawianie ani alert na liczbę błędów.
</details>

<details><summary>2. Dlaczego klucz idempotencji tworzy klient, a nie serwer?</summary>

Tylko klient wie, że druga próba dotyczy tej samej akcji.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **4xx:** popraw żądanie. **5xx:** problem serwera.
- **401** kim jesteś, **403** nie wolno, **409** konflikt stanu, **429** za często.
- **Idempotencja:** powtórka nie zmienia stanu drugi raz.
- **Błąd:** stały kod dla programu, tekst dla człowieka, zero szczegółów wnętrza.
</details>

## 🎬 Film i źródła

<div data-yt="XAccGbtl3Z8" data-title="Idempotency - What it is and How to Implement it" data-author="Alex Hyett" data-min="8" data-watch="Do 7:20, dalej jest przykład w .NET. Szukaj odpowiedzi na pytanie: co serwer musi zapamiętać, żeby rozpoznać powtórkę?"></div>

- [MDN: kody statusu](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [MDN: idempotent](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent)

**Dalej:** „FastAPI”, czyli ten sam kontrakt w kodzie.
