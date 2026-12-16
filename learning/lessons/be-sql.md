---
id: be-sql
created: 2026-12-16
minutes: 45
---
## Po co?

„Ile ofert AI zatwierdza sama, a ile oddaje człowiekowi?” To pierwsze pytanie, jakie ktoś zada o Twojego moderatora. Odpowiedź już leży w bazie, trzeba ją tylko wyciągnąć.

**Cel lekcji:** piszesz z pamięci raport z `JOIN` i `GROUP BY` i umiesz sprawdzić, czy zapytanie korzysta z indeksu.

## Rozgrzewka

Masz tablicę ofert i tablicę kategorii. Jak w JavaScripcie policzysz oferty w każdej kategorii?

<details><summary>Odpowiedź</summary>

Pętla, `find` po `id`, a potem `reduce` do obiektu z licznikami. W SQL opisujesz **wynik**, a kolejność pracy wybiera baza.
</details>

## Most z frontendu

| JavaScript | SQL |
|---|---|
| `.filter(x => …)` | `WHERE` |
| `.map(x => x.title)` | `SELECT title` |
| `find` w drugiej tablicy | `JOIN … ON` |
| `reduce` z licznikami | `GROUP BY` i `count(*)` |
| `.filter` po `reduce` | `HAVING` |
| `.sort().slice(0, 20)` | `ORDER BY … LIMIT 20` |

## Baza do ćwiczeń

Jedno polecenie stawia PostgreSQL w wersji zbliżonej do GearLoot.

```powershell Uruchom bazę
docker run -d --name sql-lab -e POSTGRES_PASSWORD=lokalne postgres:16-alpine
```

```powershell Wejdź do konsoli
docker exec -it sql-lab psql -U postgres
```

```sql Wklej tabele i dane
CREATE TABLE listings (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL);
CREATE TABLE craft_categories (id int PRIMARY KEY, name text NOT NULL);
CREATE TABLE listing_crafts (
  listing_id int REFERENCES listings(id),
  craft_category_id int REFERENCES craft_categories(id),
  PRIMARY KEY (listing_id, craft_category_id));
CREATE TABLE audit (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action text NOT NULL, target_id int);

INSERT INTO craft_categories VALUES (1,'Kowalstwo'),(2,'Krawiectwo'),(3,'Druk 3D');
INSERT INTO listings(title) VALUES ('Miecz LARP'),('Hełm'),('Tunika'),('Maska'),('Płaszcz');
INSERT INTO listing_crafts VALUES (1,1),(2,1),(2,3),(3,2),(5,2);
INSERT INTO audit(action,target_id) VALUES
 ('listing.approve',1),('listing.ai_escalate',2),('listing.approve',3),
 ('listing.ai_escalate',5),('listing.ai_escalate',5);
```

## JOIN: kto wypada z wyniku?

Maska nie ma żadnej kategorii.

```sql INNER i LEFT JOIN
SELECT l.title, c.name
FROM listings l
LEFT JOIN listing_crafts lc ON lc.listing_id = l.id
LEFT JOIN craft_categories c ON c.id = lc.craft_category_id
ORDER BY l.id;
```

```picker Wybierz rodzaj JOIN
[["JOIN", "<div class='cell in'><b>5 wierszy</b>Miecz, Hełm ×2, Tunika, Płaszcz</div><p class='note'>Maska zniknęła bez ostrzeżenia. <code>JOIN</code> zostawia tylko pary.</p>"],
["LEFT JOIN", "<div class='cell ok'><b>6 wierszy</b>to samo i Maska z pustą kategorią</div><p class='note'>Lewa tabela zostaje w całości. Brak pary to <code>NULL</code>.</p>"]]
```

Hełm jest dwa razy, bo ma dwie kategorie. **JOIN potrafi pomnożyć wiersze** i zaraz to zaboli.

> 📓 Narysuj dwie tabele i strzałki. Zaznacz, kto wypada.

## GROUP BY i cicha pomyłka

```sql Decyzje według rodzaju
SELECT action, count(*) AS decyzje, count(DISTINCT target_id) AS oferty
FROM audit
GROUP BY action;
```

<details><summary>Wynik</summary>

```text
       action        | decyzje | oferty
---------------------+---------+--------
 listing.ai_escalate |       3 |      2
 listing.approve     |       2 |      2
```
</details>

Trzy eskalacje, ale dwie oferty: płaszcz wrócił do AI po 24 godzinach. `count(*)` liczy **wiersze**, a `count(DISTINCT …)` **różne oferty**.

```flow Skąd biorą się zawyżone liczby
pl 1 oferta | Płaszcz
+ pl 2 wpisy w dzienniku | dwie eskalacje
bad JOIN | 2 wiersze
bad count(*) | „2 oferty”
```

Agent kodujący często popełnia ten błąd, a raport wygląda wiarygodnie. Zawsze zapytaj: **czego jeden wiersz dotyczy po JOIN?**

## Indeks

Bez indeksu baza czyta całą tabelę. Z indeksem idzie prosto do wierszy, jak w spisie na końcu książki.

```sql Sprawdź plan zapytania
CREATE TABLE audit_big (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action text NOT NULL, target_id int);
INSERT INTO audit_big(action, target_id)
  SELECT 'listing.approve', g % 50000 FROM generate_series(1, 500000) g;
ANALYZE audit_big;

EXPLAIN ANALYZE SELECT * FROM audit_big WHERE target_id = 777;
CREATE INDEX audit_big_target_idx ON audit_big(target_id);
EXPLAIN ANALYZE SELECT * FROM audit_big WHERE target_id = 777;
```

Pomiar z przygotowania lekcji, pół miliona wierszy przed założeniem indeksu:

| | Bez indeksu | Z indeksem |
|---|---|---|
| Plan | `Seq Scan` | `Index Scan` |
| Odczyt | 19 ms | 0,025 ms |
| Dopisanie 200 tys. wierszy | 470 ms | 812 ms |
| Dodatkowe miejsce | 0 | 11 MB przy tabeli 50 MB |

**Indeks przyspiesza odczyt, a spowalnia zapis.** To jeden pomiar, u Ciebie liczby będą inne. Zamiast `Seq Scan` możesz zobaczyć `Parallel Seq Scan`: to samo, rozdzielone na kilka procesów. Z indeksem bywa też `Bitmap Index Scan`.

## Kiedy indeks nie pomoże

```quiz Pomoże indeks na tej kolumnie?
{"options": ["Pomoże", "Nie pomoże"], "questions": [
["`WHERE target_id = 777`", 0, "Dokładna wartość i mało pasujących wierszy."],
["`WHERE target_id + 0 = 777`", 1, "Indeks przechowuje kolumnę, a nie wynik działania. Baza wraca do czytania całości."],
["`WHERE title ILIKE '%miecz%'`", 1, "Zwykły indeks nie szuka w środku tekstu. Do tego służą inne indeksy, np. trigramowe."],
["Tabela z 50 wierszami.", 1, "Baza i tak przeczyta całość, bo tak jest szybciej."]
]}
```

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Raport w backoffice: zatwierdzone, odrzucone i przekazane człowiekowi. Źródło to `admin_audit_log`.

**Pułapka w danych:** akcje `listing.approve` i `listing.reject` zapisuje zarówno człowiek, jak i AI. Rozróżnia ich dopiero konto w `admin_users` z `is_ai_actor = true`. Bez tego `JOIN` przypiszesz AI cudze decyzje.

**Druga pułapka:** `listing.ai_escalate` oznacza też awarię modelu, zły format odpowiedzi i limit ofert sprzedawcy. Powód jest w polu `meta`. Błąd zapisu do dziennika nie przerywa moderacji, więc może w nim czegoś brakować.

### Co zauważyłem w kolejce

Zapytanie kolejki AI sprawdza dla każdej oferty, czy w ostatnich 24 godzinach była eskalacja. Szuka po `target_id`, a migracje zakładają w dzienniku tylko indeks na `created_at`.

Przy obecnym ruchu to bez znaczenia. Zanim dodasz indeks, uruchom `EXPLAIN ANALYZE` na prawdziwych danych. „Zmierzyłem, więc nie dodałem” to świetna odpowiedź na rozmowie.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Liczenie w Vue | Trzeba by pobrać cały dziennik do przeglądarki. |
| Osobna tabela z sumami | Szybsza, ale może się rozjechać z dziennikiem. Dopiero gdy zapytanie będzie wolne. |
| Narzędzie analityczne | Za duże na trzy liczby. |

</div>

## Ćwiczenie: raport o eskalacjach

Na bazie z tej lekcji napisz jedno zapytanie. Kolumny: kategoria, liczba ofert, odsetek ofert z eskalacją.

**Gotowe, gdy:**
- Krawiectwo ma 2 oferty i 50%, Kowalstwo 2 i 50%, Druk 3D 1 i 100%,
- dwie eskalacje płaszcza nie psują wyniku,
- umiesz dodać wiersz „bez kategorii” dla Maski,
- piszesz to drugi raz bez zaglądania.

<details><summary>Podpowiedź 1</summary>

Zacznij od samych kategorii i liczby ofert. Dopiero potem dołóż dziennik.
</details>

<details><summary>Podpowiedź 2</summary>

Poszukaj: `count(DISTINCT …) FILTER (WHERE …)`. Dzielenie liczb całkowitych obcina ułamek, więc pomnóż przez `100.0`.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Decyzje AI są zapisywane w dzienniku w PostgreSQL, więc mogę policzyć odsetek eskalacji w każdej kategorii. Pilnuję, czy liczę wiersze, czy oferty, bo `JOIN` łatwo zawyża wynik. Indeks dodaję dopiero po obejrzeniu planu zapytania”.

</div>

<details><summary>Zapytanie jest wolne. Od czego zaczynasz?</summary>

Od `EXPLAIN ANALYZE`. Patrzę, czy jest `Seq Scan` na dużej tabeli i ile wierszy odrzucił filtr. Potem dopiero indeks albo zmiana zapytania, i drugi pomiar.
</details>

<details><summary>Dlaczego nie założyć indeksów na wszystko?</summary>

Każdy indeks trzeba aktualizować przy zapisie i zajmuje miejsce. W pomiarze, który znam, dopisywanie trwało o ok. 70% dłużej z jednym indeksem.
</details>

<details><summary>WHERE a HAVING?</summary>

`WHERE` filtruje wiersze przed grupowaniem, `HAVING` grupy po nim.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **JOIN:** tylko pary. **LEFT JOIN:** cała lewa tabela.
- **count(\*)** liczy wiersze, **count(DISTINCT id)** rzeczy.
- **Seq Scan:** cała tabela. **Index Scan:** prosto do wierszy.
- **Indeks:** szybszy odczyt, wolniejszy zapis.
</details>

## 🎬 Film i źródła

<div data-yt="teMXE6hzva0" data-title="How SQL Indexes Actually Work (Step-by-Step)" data-author="Milan Jovanović" data-min="16" data-watch="Całość po karcie „Indeks”. Pokazuje plany zapytań w PostgreSQL. Najważniejsze: 2:16–5:51 (plan i B-drzewo) oraz 14:11 (koszt miejsca)."></div>

- [SQLBolt](https://sqlbolt.com/): krótkie ćwiczenia w przeglądarce
- [Use The Index, Luke](https://use-the-index-luke.com/): indeksy od podstaw
- [PostgreSQL: EXPLAIN](https://www.postgresql.org/docs/16/using-explain.html)

**Dalej:** „Model bazy i transakcje”.
