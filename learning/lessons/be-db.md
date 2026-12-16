---
id: be-db
created: 2026-12-16
minutes: 45
---
## Po co?

Agent AI napisał kod: odczytaj ofertę, sprawdź status, zapisz werdykt. Testy przechodzą. Na produkcji AI zatwierdza ofertę, którą moderator przed chwilą odrzucił.

Każda linia z osobna jest poprawna. Błąd siedzi **między** nimi.

**Cel lekcji:** rysujesz, co się dzieje, gdy człowiek i AI moderują tę samą ofertę w tej samej chwili, i wskazujesz dwa sposoby obrony.

## Rozgrzewka

Dwie karty przeglądarki czytają z `localStorage` licznik `5`. Obie dodają 1 i zapisują. Ile wyniesie licznik?

<details><summary>Odpowiedź</summary>

6, a nie 7. Druga karta nadpisała pierwszą starą wartością. To **wyścig** (race condition), tak samo wygląda w bazie.
</details>

## Relacje w trzech zdaniach

```flow Tabele moderacji w GearLoot
pl profiles | sprzedawca
glr listings | jeden sprzedawca, wiele ofert
pl listing_crafts | tabela łącząca
pl craft_categories | jedna kategoria, wiele ofert
```

- **1-N:** klucz obcy leży po stronie „wielu”. Oferta ma `seller_id`.
- **N-M:** potrzebna jest trzecia tabela z parą kluczy.
- **Klucz obcy to strażnik:** nie pozwoli wskazać kategorii, której nie ma. `ON DELETE CASCADE` usuwa powiązania razem z ofertą.

> 📓 Narysuj trzy tabele i zaznacz klucze obce.

## Transakcja: wszystko albo nic

Między `BEGIN` a `COMMIT` zmiany są tymczasowe. Błąd cofa całość.

```sql Druga komenda zawodzi
BEGIN;
UPDATE listings SET status = 'published' WHERE id = 2;
INSERT INTO listing_crafts VALUES (2, 99);   -- nie ma kategorii 99
COMMIT;
SELECT status FROM listings WHERE id = 2;
```

<details><summary>Wynik</summary>

```text
ERROR:  insert or update on table "listing_crafts" violates foreign key constraint
pending_review
```

`COMMIT` po błędzie zadziałał jak `ROLLBACK`. Zmiana statusu też zniknęła.
</details>

Bez transakcji zostałaby oferta opublikowana, ale bez kategorii.

## Wyścig krok po kroku

Sama transakcja **nie chroni** przed wyścigiem. Sprawdziłem to na PostgreSQL 16:

```sql Dwie sesje naraz, bez blokady
-- sesja AI
BEGIN;
SELECT status FROM listings WHERE id = 1;   -- pending_review
--                         w tym czasie moderator: UPDATE … 'rejected'; COMMIT;
UPDATE listings SET status = 'published', moderated_by = 'AI' WHERE id = 1;
COMMIT;
```

```flow Decyzja na podstawie starego odczytu
in AI czyta | pending_review
wait Człowiek | zapisuje „odrzucona”
bad AI zapisuje | „opublikowana”
bad Wynik | published / AI
```

Między odczytem a zapisem powstaje szczelina. Nazywa się **check-then-act** albo TOCTOU.

## Trzy sposoby obrony

```picker Wybierz sposób
[["FOR UPDATE", "<div class='cell ok'><b>Zablokuj wiersz przy odczycie</b><code>SELECT … WHERE id = 1 FOR UPDATE</code><br>Kto przyjdzie drugi, czeka, a potem widzi świeży stan.</div><p class='note'>W teście AI czekała, aż człowiek skończy, i odczytała: rejected / czlowiek. Trzymaj transakcję krótko.</p>"],
["Warunek w UPDATE", "<div class='cell ok'><b>Sprawdzenie i zapis w jednym kroku</b><code>UPDATE … WHERE id = 1 AND moderated_by IS NULL</code><br>Zero zmienionych wierszy oznacza przegraną.</div><p class='note'>Najprostsze, gdy warunek mieści się w jednym zapytaniu.</p>"],
["Numer wersji", "<div class='cell ok'><b>Zapisz, jeśli nikt nie zmienił</b><code>UPDATE … SET version = version + 1 WHERE id = 1 AND version = 7</code></div><p class='note'>Dobre, gdy między odczytem a zapisem mijają sekundy, np. model myśli albo człowiek wypełnia formularz.</p>"]]
```

**Nie wołaj modelu w otwartej transakcji.** Blokada trwałaby tyle, co odpowiedź GLM, a połączenie z bazą byłoby zajęte.

## Migracje

Migracja to skrypt zmieniający strukturę bazy, trzymany w repo jak kod. Ma krok w przód (`up`) i w tył (`down`).

| Zasada | Powód |
|---|---|
| Nie edytuj wykonanej migracji | Inna baza już ją zastosowała. Dopisz nową. |
| Nowa kolumna `NOT NULL` z wartością domyślną | Stare wiersze inaczej nie przejdą. |
| Dodaj, przepnij kod, usuń później | W trakcie wdrożenia działa stara i nowa wersja aplikacji. |

## 🎭 GearLoot

<div class="gl">

### Co już działa

`backofficeListingsService.moderate()` dla AI otwiera transakcję, blokuje ofertę przez `FOR UPDATE OF l` i dopiero wtedy sprawdza stan. Jeśli ktoś ją ocenił, AI dostaje 409.

```flow Z blokadą wygrywa człowiek
wait Człowiek | UPDATE, potem COMMIT
in AI | FOR UPDATE, czeka
ok AI widzi | oceniona przez człowieka
bad 409 | decyzja zostaje
```

### A gdy AI jest pierwsza?

Ścieżka człowieka nie ma tego warunku, więc jego zapis nadpisze werdykt AI. **W obu kolejnościach wygrywa człowiek.** To celowa nierówność.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Osobny `SELECT` przed zapisem | Zostawia szczelinę. Komentarz w kodzie mówi o tym wprost. |
| Blokada na czas myślenia modelu | Zablokowałaby moderatora na wiele sekund. |
| Zakaz edycji w trakcie oceny | Uciążliwe dla sprzedawcy. |

</div>

## Ćwiczenie: zobacz wyścig

Uruchom PostgreSQL z lekcji „SQL: zapytania i indeksy” albo `docker run -d --name db-lab -e POSTGRES_PASSWORD=lokalne postgres:16-alpine`. Otwórz **dwa** okna `psql`.

1. Utwórz tabelę `oferty_lab` z kolumnami `id`, `status`, `moderated_by` i dodaj jeden wiersz `pending_review`.
2. Doprowadź do nadpisania decyzji człowieka, wpisując komendy na zmianę.
3. Powtórz z `FOR UPDATE`. Które okno czeka?
4. Powtórz z warunkiem w `UPDATE`. Co mówi `UPDATE 0`?

**Gotowe, gdy:**
- rysujesz oba przebiegi z pamięci,
- umiesz powiedzieć, kiedy wybierzesz numer wersji zamiast blokady.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „U mnie człowiek i AI mogą oceniać tę samą ofertę w tej samej chwili. Werdykt AI blokuje wiersz przez `FOR UPDATE` i dopiero wtedy sprawdza stan, więc człowiek zawsze wygrywa.”.

</div>

<details><summary>Przecież jest transakcja. Skąd wyścig?</summary>

Na domyślnym poziomie PostgreSQL, READ COMMITTED, transakcja nie blokuje wierszy przy zwykłym odczycie. Ktoś inny może je zmienić, zanim zapiszę.
</details>

<details><summary>Co to jest zakleszczenie?</summary>

A trzyma wiersz 1 i czeka na 2, a B odwrotnie. PostgreSQL wykrywa to i przerywa jedną transakcję. Zapobiegam, blokując wiersze zawsze w tej samej kolejności.
</details>

<details><summary>Jak sprawdzasz kod transakcyjny od agenta?</summary>

Szukam odczytu, decyzji i zapisu. Pytam, co się stanie, gdy ktoś wejdzie między nie. Potem patrzę, czy `ROLLBACK` i zwolnienie połączenia działają także przy wyjątku.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Transakcja:** wszystko albo nic. Nie chroni sama przed wyścigiem.
- **Wyścig:** odczyt, cudza zmiana, zapis na starej podstawie.
- **FOR UPDATE:** krótka blokada. **Wersja:** gdy mija dużo czasu.
- **Model poza transakcją**, zawsze.
</details>

## 🎬 Film i źródła

<div data-yt="FA5XuXx0PC8" data-title="Postgres Concurrency Control: SELECT FOR UPDATE" data-author="Attila Toth" data-min="9" data-watch="Całość przed ćwiczeniem. Porównaj przykład z filmu z moderacją ofert."></div>

- [PostgreSQL: blokady](https://www.postgresql.org/docs/16/explicit-locking.html)
- [PostgreSQL: poziomy izolacji](https://www.postgresql.org/docs/16/transaction-iso.html)
- [PostgreSQL: tutorial](https://www.postgresql.org/docs/current/tutorial.html)

**Dalej:** „Uwierzytelnianie i uprawnienia”.
