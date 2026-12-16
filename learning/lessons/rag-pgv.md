---
id: rag-pgv
created: 2026-12-16
minutes: 45
---
## Po co?

Masz wektory ofert. Gdzie je trzymać? W ogłoszeniach zobaczysz Pinecone, Qdrant, Weaviate. A GearLoot ma już PostgreSQL z ofertami, statusami i kopiami zapasowymi.

**pgvector** dodaje do niego nowy typ kolumny. Nic więcej.

**Cel lekcji:** wyszukiwanie z filtrem kategorii, tylko na opublikowanych ofertach, i umiesz uzasadnić wybór bazy.

## Rozgrzewka

Trzymasz listę ofert w Pinia i jej kopię w drugim store „do wyszukiwania”. Co się prędzej czy później stanie?

<details><summary>Odpowiedź</summary>

Rozjadą się: oferta zniknie z jednego, a zostanie w drugim. Osobna baza wektorowa to taki drugi store, tylko przez sieć.
</details>

## Uruchom i spróbuj

```powershell Baza z rozszerzeniem
docker run -d --name vec-lab -e POSTGRES_PASSWORD=lokalne pgvector/pgvector:pg16
```

```powershell Konsola
docker exec -it vec-lab psql -U postgres
```

```sql Trzy wymiary zamiast 384
CREATE EXTENSION vector;
CREATE TABLE listings (id int PRIMARY KEY, title text, status text, v vector(3));
INSERT INTO listings VALUES
 (1, 'Miecz',  'published', '[0.9, 0.1, 0.0]'),
 (2, 'Pałasz', 'published', '[0.8, 0.2, 0.1]'),
 (3, 'Tunika', 'published', '[0.1, 0.9, 0.2]'),
 (4, 'Topór',  'draft',     '[0.9, 0.2, 0.0]');

SELECT title, round((1 - (v <=> '[1, 0.1, 0]'))::numeric, 2) AS podobne
FROM listings
WHERE status = 'published'
ORDER BY v <=> '[1, 0.1, 0]'
LIMIT 2;
```

<details><summary>Wynik</summary>

```text
 title  | podobne
--------+---------
 Miecz  |    1.00
 Pałasz |    0.98
```
</details>

`<=>` to **odległość** kosinusowa: im mniej, tym bliżej. Dlatego podobieństwo to `1 - odległość`. Pomylenie kierunku sortowania daje najgorsze wyniki na górze.

> 📓 Zapisz: `<=>` rośnie, gdy teksty się oddalają.

## Indeks HNSW

Bez indeksu baza porównuje pytanie z **każdym** wierszem. HNSW buduje sieć skrótów między sąsiadami.

```flow Szukanie po skrótach
pl Górny poziom | kilka punktów, duże skoki
pl Środek | coraz bliżej
ok Dół | sprawdź najbliższych sąsiadów
```

To jak jazda autostradą, potem drogą lokalną. Szybko, ale **można przegapić** kogoś, do kogo nie prowadził skrót.

```sql Załóż indeks
CREATE INDEX ON listings USING hnsw (v vector_cosine_ops);
```

Pomiar na 50 tysiącach sztucznych wektorów, 384 wymiary, pgvector 1.0:

| | Bez indeksu | HNSW |
|---|---|---|
| Zapytanie | 19,7 ms | 0,6 ms |
| Wynik | dokładny | **8 z 10** tych samych |
| Budowa | brak | 9 s |
| Miejsce | tabela 78 MB | + ok. 99 MB indeksów |

Przy tysiącu ofert indeks jest zbędny: dokładne wyszukiwanie trwa ułamek milisekundy. **Zacznij bez niego.**

## Filtr i indeks razem

Tu kryje się pułapka, o którą pytają na rozmowach. Indeks oddaje np. 40 najbliższych, a **dopiero potem** działa filtr.

```picker 10 wyników, ale tylko z wybranej grupy
[["Grupa to 5% ofert", "<div class='cell bad'><b>Bez doszukiwania: 3 wyniki zamiast 10</b></div><div class='cell ok'><b>Z doszukiwaniem: 10</b></div><p class='note'>Z 40 kandydatów filtr przepuścił tylko trzech.</p>"],
["Grupa to 0,1% ofert", "<div class='cell bad'><b>Bez doszukiwania: 0 wyników</b></div><div class='cell ok'><b>Z doszukiwaniem: 10</b></div><p class='note'>Użytkownik widzi „brak ofert”, choć pasujące istnieją.</p>"]]
```

Wyniki z mojego testu. Steruje tym ustawienie `hnsw.iterative_scan`. W pgvector 1.0 doszukiwanie było włączone domyślnie, w starszych wersjach trzeba je włączyć. **Sprawdź swoją wersję:** `LOAD 'vector'; SHOW hnsw.iterative_scan;`. Bez `LOAD` nowa sesja zgłosi nieznany parametr.

Inne wyjście: indeks częściowy `… WHERE status = 'published'`, gdy filtr jest zawsze ten sam.

```quiz Prawda czy fałsz?
{"options": ["Prawda", "Fałsz"], "questions": [
["HNSW zawsze zwraca dokładnie najbliższe wektory.", 1, "To wyszukiwanie przybliżone. W teście zgadzało się 8 z 10."],
["Filtr uprawnień można zrobić w aplikacji, po odebraniu wyników.", 1, "Zostanie mniej wyników, a cudze dane opuszczą bazę. Filtr należy do zapytania."],
["Kolumna `vector(384)` przyjmie wektor z modelu o 1024 wymiarach.", 1, "Błąd zapisu. Zmiana modelu to nowa kolumna i przeliczenie wszystkiego."],
["Na tysiącu wierszy można żyć bez indeksu.", 0, "Dokładnie i szybko."]
]}
```

## pgvector czy osobna baza?

| | pgvector | Qdrant i podobne |
|---|---|---|
| Spójność z ofertami | Ta sama transakcja | Trzeba synchronizować |
| Filtry | Zwykły SQL, `JOIN` | Własny język, bardzo sprawne |
| Utrzymanie | Nic nowego | Nowa usługa, kopie, monitoring |
| Skala | Do milionów wektorów zwykle spokojnie | Setki milionów, podział na serwery |

**Osobna baza ma sens**, gdy wektorów jest bardzo dużo, wyszukiwanie obciąża główną bazę albo potrzebujesz funkcji, której pgvector nie ma. „Bo tak robią inni” to nie powód.

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

```flow Wyszukiwanie w jednym zapytaniu
in Pytanie | wektor
ok PostgreSQL | status, kategoria, cena i bliskość
glr Wynik | 10 ofert, zawsze aktualnych
```

Oferta zawieszona znika z wyników **natychmiast**, bo filtr czyta ten sam wiersz.

### Zmiana obrazu

Produkcja to `postgres:16-alpine`, bez pgvector. Kroki: kopia, próba przywrócenia, test na środowisku deweloperskim z `pgvector/pgvector:pg16`, dopiero potem produkcja.

Uwaga: obrazy różnią się systemem (Alpine i Debian), a to wpływa na sortowanie tekstu. Najbezpieczniej wczytać bazę z `pg_dump`, zamiast podpinać stary wolumen.

### Pamięć

Serwer ma 2 GB. Tysiąc ofert po 384 liczby to ok. 1,5 MB wektorów, więc bez znaczenia. Problemem byłby lokalny model embeddingów, a nie baza.

</div>

## Ćwiczenie: oferty z filtrem

1. Tabela ofert z `vector(384)`, kategorią, ceną i statusem. Wstaw swoje 30 ofert.
2. Zapytanie: bliskość, tylko `published`, kategoria i cena opcjonalne.
3. Test: szkic nigdy nie pojawia się w wynikach, nawet gdy pasuje najlepiej.
4. Wygeneruj 50 tysięcy losowych wektorów i porównaj czas bez indeksu i z HNSW.

**Gotowe, gdy:**
- pokazujesz plan z `EXPLAIN ANALYZE` przed i po,
- liczysz, ile wyników HNSW zgadza się z dokładnymi,
- wyjaśniasz, dlaczego rzadki filtr może zwrócić za mało wierszy,
- podajesz jeden warunek, przy którym wybierzesz osobną bazę.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Wybieram pgvector, bo oferty są już w PostgreSQL. Filtr statusu i wyszukiwanie to jedno zapytanie, więc zawieszona oferta znika od razu. Przy małej skali szukam dokładnie, bez indeksu. HNSW dodam, gdy zmierzę potrzebę, i sprawdzę, ile trafności tracę”.

</div>

<details><summary>Dlaczego pgvector, a nie osobna baza wektorowa?</summary>

Jedna transakcja, jeden backup, SQL do filtrów i mniej pamięci na małym serwerze. Zmieniłbym zdanie przy dziesiątkach milionów wektorów albo gdy wyszukiwanie zaczęłoby spowalniać resztę.
</details>

<details><summary>Jak dopilnujesz, żeby użytkownik nie zobaczył cudzych danych?</summary>

Warunek uprawnień jest częścią zapytania SQL, z tożsamością z sesji. Do tego test, który próbuje znaleźć cudzy dokument.
</details>

<details><summary>HNSW gubi wyniki. Co regulujesz?</summary>

`hnsw.ef_search`, czyli liczbę sprawdzanych kandydatów. Więcej to lepsza trafność i dłuższy czas.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **`<=>`** to odległość: sortuj rosnąco.
- **HNSW:** szybko, w przybliżeniu.
- **Filtr po indeksie** może zabrać wyniki. Doszukiwanie pomaga.
- **Mało danych:** bez indeksu.
- **Jedna baza** = brak synchronizacji.
</details>

## 🎬 Film i źródła

<div data-yt="77QH0Y2PYKg" data-title="Vector Database Search - Hierarchical Navigable Small Worlds (HNSW) Explained" data-author="DataMListic" data-min="8" data-watch="Całość, jeśli chcesz zobaczyć, jak powstają skróty. Na rozmowę wystarczy karta „Indeks HNSW”."></div>

- [pgvector](https://github.com/pgvector/pgvector): sekcje HNSW i Filtering

**Dalej:** „Wyszukiwanie hybrydowe i reranking”.
