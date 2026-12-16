---
id: be-docker
created: 2026-12-16
minutes: 40
---
## Po co?

VPS GearLoot ma 2 GB pamięci. Stawiasz obok serwis AI, który ma wyciek pamięci. Po godzinie system zabija proces, żeby się ratować. Wybiera bazę danych.

Docker używasz od dawna. Teraz chodzi o to, żeby **umieć uzasadnić każdą linię**.

**Cel lekcji:** jedna komenda stawia API i PostgreSQL z pgvector, a Ty tłumaczysz, co się dzieje po kolei.

## Rozgrzewka

Robisz `docker compose down`, a potem `up`. Czy dane w bazie przetrwają?

<details><summary>Odpowiedź</summary>

Tak, jeśli baza zapisuje na **wolumenie**. Kontener jest jednorazowy, a wolumen żyje osobno. `docker compose down -v` usunie także wolumen.
</details>

## Most z frontendu

| Znasz | Docker |
|---|---|
| `package.json` i lockfile | `Dockerfile` |
| zbudowany `dist/` | obraz |
| otwarta karta z aplikacją | kontener |
| `localStorage` | wolumen |
| proxy w Vite do `/api` | sieć: kontenery wołają się po nazwie usługi |

**Gdzie analogia się kończy:** kontener to nie maszyna wirtualna. Dzieli jądro systemu z gospodarzem, dlatego startuje w ułamku sekundy.

## Cztery pojęcia na jednym rysunku

```flow Od przepisu do działania
pl Dockerfile | przepis
pl Obraz | gotowa paczka, niezmienna
ok Kontener | działający proces
pl Wolumen | dane, które przetrwają
```

Z jednego obrazu uruchomisz wiele kontenerów. Poprawka w kodzie oznacza **nowy obraz**, a nie zmianę w działającym kontenerze.

> 📓 Narysuj to i dopisz, co znika po `down`.

## Dockerfile dla Pythona

```docker Dockerfile
FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:0.13.16 /uv /bin/uv
WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

COPY src ./src
USER nobody
CMD [".venv/bin/uvicorn", "moderator.main:app", "--app-dir", "src", "--host", "0.0.0.0", "--port", "8000"]
```

| Linia | Dlaczego |
|---|---|
| Najpierw `pyproject.toml`, potem kod | Docker pamięta warstwy. Zmiana w kodzie nie instaluje bibliotek od nowa. |
| `--locked` | Budowa zawiedzie, jeśli lockfile jest nieaktualny. Ta sama wersja wszędzie. |
| `--no-install-project` | Instaluje same biblioteki. Kodu w tej warstwie jeszcze nie ma, więc budowa projektu by zawiodła. |
| `USER nobody` | Przejęty proces nie ma praw roota w kontenerze. |
| `--host 0.0.0.0` | Na `127.0.0.1` serwer słyszałby tylko siebie. |
| `-slim`, nie `-alpine` | Część bibliotek nie ma gotowych paczek dla Alpine i buduje się długo. |

Utwórz też `.dockerignore` z `.venv`, `.env` i `__pycache__`. Bez niego `COPY . .` potrafi wnieść sekrety do obrazu.

## Compose: API i baza

```yaml compose.yaml
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD:?ustaw w .env}
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10

  api:
    build: .
    environment:
      DATABASE_URL: postgresql://postgres:${DB_PASSWORD}@db:5432/postgres
    ports:
      - "127.0.0.1:8000:8000"
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    mem_limit: 256m

volumes:
  db_data:
```

```flow Co się dzieje po docker compose up
pl Sieć i wolumen | powstają pierwsze
pl db | startuje
ok db healthy | pg_isready odpowiada
glr api | dopiero teraz
```

<details><summary>Wynik z uruchomienia</summary>

```text
{"status":"ok"}
api  Up 3 seconds
db   Up 9 seconds (healthy)
api  42.36MiB / 256MiB
```

`/health` odpowiada, a `CREATE EXTENSION vector` działa. Obraz API zajął 257 MB.
</details>

## Najczęstsze pułapki

```picker Objaw
[["Connection refused", "<div class='cell bad'><b>API łączy się z <code>localhost:5432</code></b>W kontenerze localhost to on sam.</div><p class='note'>Użyj nazwy usługi: <code>db:5432</code>.</p>"],
["Baza widoczna z internetu", "<div class='cell bad'><b><code>ports: \"5432:5432\"</code></b>Otwiera port na wszystkich interfejsach serwera.</div><p class='note'>Bazy nie wystawiaj wcale. API przypnij do <code>127.0.0.1</code>.</p>"],
["API startuje przed bazą", "<div class='cell bad'><b>Samo <code>depends_on: [db]</code></b>Czeka na start kontenera, a nie na gotowość bazy.</div><p class='note'>Dodaj <code>healthcheck</code> i <code>service_healthy</code>.</p>"],
["Sekret w obrazie", "<div class='cell bad'><b><code>ENV API_KEY=…</code> w Dockerfile</b>Zostaje w historii warstw na zawsze.</div><p class='note'>Podawaj sekrety przy uruchomieniu.</p>"]]
```

## 🎭 GearLoot

<div class="gl">

### Co już działa

Produkcja to PostgreSQL 16, serwer Bun, klient, proxy i tunel Cloudflare. Serwer czeka na zdrową bazę, a obrazy przychodzą z rejestru. `Dockerfile` serwera ma dwa etapy: budowanie i uruchomienie.

### Co wdrożyć

Serwis AI jako osobny kontener **z limitem pamięci**. W plikach Compose nie ma dziś żadnego limitu.

```flow Co chroni limit
bad Serwis AI | wyciek pamięci
wait Limit 256 MB | zabity i uruchomiony ponownie
ok PostgreSQL | działa dalej
```

### Ile mam miejsca?

Notatki w repo się różnią. Jedna podaje zmierzone ok. 87 MB, a `ARCHITECTURE.md` zakłada ok. 560 MB na zestaw, czyli ponad 1 GB dla dev i prod razem. Do tego n8n: 300–600 MB.

Pusty serwis FastAPI zajął 42 MB, prawdziwy będzie większy. Dlatego **najpierw zmierz przez `docker stats`**, potem ustaw limit z zapasem.

### Odrzucone opcje

| Opcja | Dlaczego nie |
|---|---|
| Model na własnym serwerze | 2 GB nie wystarczy na sensowny model. |
| Kubernetes | Jedna maszyna i kilka kontenerów go nie potrzebują. |
| Serwis AI w kontenerze serwera | Wspólna awaria i wspólna pamięć. |

### Uwaga na pgvector

Produkcja używa `postgres:16-alpine`, który go nie ma. Do wyszukiwania znaczeniowego zmienisz obraz na `pgvector/pgvector:pg16`. Najpierw kopia i próba na środowisku testowym: zmiana bazowego systemu może wpłynąć na sortowanie tekstu w indeksach.

</div>

## Ćwiczenie: moderator w Compose

1. Dodaj `Dockerfile`, `.dockerignore` i `compose.yaml` do `exercises/moderator`.
2. `GET /health` ma sprawdzać połączenie z bazą, a nie tylko zwracać `ok`.
3. Ustaw `mem_limit: 64m` i zobacz w `docker stats`, co się dzieje.

**Gotowe, gdy:**
- `docker compose up --build` działa na czystym klonie repo z plikiem `.env`,
- po zmianie w kodzie instalacja bibliotek pokazuje `CACHED`,
- brak `DB_PASSWORD` zatrzymuje start z czytelnym komunikatem,
- portu bazy nie widać z sieci.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „GearLoot działa na małym VPS w Compose. Serwer startuje dopiero, gdy baza odpowie na healthcheck. Serwis AI planuję jako osobny kontener z limitem pamięci, bo przy 2 GB jego awaria nie może zabrać pamięci bazie”.

</div>

<details><summary>Czym obraz różni się od kontenera?</summary>

Obraz to niezmienna paczka, kontener to działający proces z tej paczki. Jak klasa i obiekt.
</details>

<details><summary>Jak zmniejszasz obraz i czas budowania?</summary>

Mniejszy obraz bazowy, zależności przed kodem, `.dockerignore`, budowanie w dwóch etapach. W obrazie końcowym zostaje tylko to, co potrzebne do działania.
</details>

<details><summary>Co się dzieje po przekroczeniu limitu pamięci?</summary>

Jądro zabija proces w kontenerze. Widać to jako `OOMKilled` w `docker inspect`. Uruchomi się ponownie, jeśli ustawiono `restart`.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Obraz** niezmienny, **kontener** jednorazowy, **wolumen** trwały.
- Zależności przed kodem, bo liczy się cache warstw.
- Między kontenerami: **nazwa usługi**, nie `localhost`.
- **Sekrety** przy uruchomieniu, nie w obrazie.
- **Limit pamięci** chroni sąsiadów.
</details>

## 🎬 Film i źródła

<div data-yt="Qw9zlE3t8Ko" data-title="Docker Compose in 12 Minutes" data-author="Jake Wright" data-min="12" data-watch="Obejrzyj dla idei wielu usług w jednym pliku. Film jest stary: dziś nie piszesz pola version, a komenda to docker compose, bez myślnika."></div>

- [Docker Compose: dokumentacja](https://docs.docker.com/compose/)
- [Compose: kolejność startu](https://docs.docker.com/compose/how-tos/startup-order/)
- [uv w Dockerze](https://docs.astral.sh/uv/guides/integration/docker/)

**Dalej:** koniec etapu. Napisz „przepytaj mnie z backendu”, a potem „Jak działa LLM”.
