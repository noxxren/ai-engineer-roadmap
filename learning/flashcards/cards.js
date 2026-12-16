// Fiszki AI. Nowe karty dopisuj na końcu CARDS: numer karty to jej pozycja.
window.STAGES = {
  "s0": "Etap 0 · Python",
  "s1": "Etap 1 · Backend i dane",
  "s2": "Etap 2 · Praca z API modeli",
  "s3": "Etap 3 · Ewaluacja i bezpieczeństwo",
  "s4": "Etap 4 · RAG",
  "s5": "Etap 5 · Agenci",
  "sd": "📐 Projektowanie systemów AI",
  "s6": "Etap 6 · Produkcja"
}
window.LESSONS = {
  "py-env": "Środowisko: uv i pyproject",
  "py-syntax": "Składnia i kolekcje",
  "py-classes": "Funkcje, klasy, wyjątki",
  "py-types": "Type hints i Pydantic",
  "py-async": "async/await",
  "py-test": "pytest",
  "be-http": "HTTP i REST od strony serwera",
  "be-fastapi": "FastAPI",
  "be-sql": "SQL: zapytania i indeksy",
  "be-db": "Model bazy i transakcje",
  "be-auth": "Uwierzytelnianie i uprawnienia",
  "be-docker": "Docker i Compose",
  "llm-how": "Jak działa LLM",
  "llm-api": "Wywołanie modelu z kodu",
  "llm-prompt": "Prompt engineering",
  "llm-struct": "Structured outputs",
  "llm-tools": "Tool use",
  "llm-stream": "Streaming do interfejsu",
  "llm-vision": "Obrazy na wejściu",
  "llm-cost": "Koszt, czas i awarie",
  "ev-set": "Zbiór testowy",
  "ev-metrics": "Metryki: precision i recall",
  "ev-errors": "Analiza błędów",
  "ev-judge": "LLM jako sędzia",
  "ev-ci": "Ewaluacja w CI",
  "ev-inject": "Prompt injection",
  "rag-emb": "Embeddingi",
  "rag-chunk": "Przygotowanie i podział danych",
  "rag-pgv": "Baza wektorowa: pgvector",
  "rag-hybrid": "Wyszukiwanie hybrydowe i reranking",
  "rag-answer": "Odpowiedź ze źródłami",
  "rag-eval": "Ewaluacja RAG",
  "ag-loop": "Pętla agenta od zera",
  "ag-tools": "Projektowanie narzędzi",
  "ag-ctx": "Kontekst i pamięć",
  "ag-mcp": "MCP: własny serwer",
  "ag-human": "Człowiek w pętli",
  "ag-multi": "Wielu agentów",
  "ag-fw": "LangGraph",
  "sd-method": "Przebieg rozmowy projektowej",
  "sd-numbers": "Szacunki: ruch, koszt, czas",
  "sd-design": "Wybór rozwiązania i awarie",
  "sd-case": "Przypadek: obsługa klienta",
  "sd-train": "Trening: pięć zadań na czas"
}
window.CARDS = [
  {
    "term": "Type hint",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "Opis typu dla ludzi, edytora i narzędzi. **Python go nie sprawdza** przy uruchomieniu.",
    "fe": "Jak typ w TypeScript: pomaga pisać, ale nie pilnuje danych z sieci.",
    "code": "def f(price: float): ...\nf(\"120\")   # działa"
  },
  {
    "term": "BaseModel (Pydantic)",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "Klasa, która przy tworzeniu obiektu **sprawdza dane** według typów pól i w razie potrzeby je konwertuje. Złe dane to `ValidationError`.",
    "fe": "Jak `z.object` w Zodzie.",
    "code": "class Listing(BaseModel):\n    title: str\n    price: float"
  },
  {
    "term": "str | None a „opcjonalne”",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "`str | None` pozwala na `None`, ale pole **trzeba podać**. Pominąć je można dopiero z wartością domyślną.",
    "fe": "`string | null` kontra `note?: string`.",
    "code": "a: str | None         # wymagane\nb: str | None = None  # można pominąć"
  },
  {
    "term": "Literal",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "Zamknięta lista dozwolonych wartości. Inna wartość daje błąd `literal_error`.",
    "fe": "Jak `z.enum` albo unia tekstów w TS.",
    "code": "kind: Literal[\"spam\", \"scam\"]"
  },
  {
    "term": "model_validate_json",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "Czyta JSON **i** sprawdza pola w jednym kroku. Zwykły tekst też kończy się `ValidationError`.",
    "fe": "`JSON.parse` i `schema.parse` razem.",
    "code": "Verdict.model_validate_json(raw)"
  },
  {
    "term": "Kształt a prawda",
    "stage": "s0",
    "lesson": "py-types",
    "added": "2026-12-16",
    "def": "Walidacja sprawdza **format** odpowiedzi modelu, a nie jej trafność. Błędny, ale dobrze zapisany werdykt przejdzie.",
    "more": "Trafność mierzysz ewaluacją na zbiorze z poprawnymi odpowiedziami."
  },
  {
    "term": "Środowisko wirtualne (.venv)",
    "stage": "s0",
    "lesson": "py-env",
    "added": "2026-12-16",
    "def": "Folder z pakietami **jednego projektu**. Dzięki niemu projekty nie mieszają wersji. Nie trafia do Gita.",
    "fe": "Jak `node_modules`."
  },
  {
    "term": "pyproject.toml a uv.lock",
    "stage": "s0",
    "lesson": "py-env",
    "added": "2026-12-16",
    "def": "**pyproject.toml** mówi, czego chcesz (zakresy wersji). **uv.lock** zapisuje dokładne wersje. Oba trafiają do Gita.",
    "fe": "`package.json` i `package-lock.json`.",
    "code": "uv add pydantic"
  },
  {
    "term": "uv run",
    "stage": "s0",
    "lesson": "py-env",
    "added": "2026-12-16",
    "def": "Uruchamia komendę w środowisku projektu. Najpierw **sam doinstaluje**, czego brakuje.",
    "fe": "Jak `npm run`, ale z automatycznym `npm install`.",
    "code": "uv run pytest"
  },
  {
    "term": "List comprehension",
    "stage": "s0",
    "lesson": "py-syntax",
    "added": "2026-12-16",
    "def": "Nowa lista w jednym wyrażeniu: **co** robię, **skąd** biorę, **które** zostawiam.",
    "fe": "`filter` i `map` razem.",
    "code": "[o[\"title\"] for o in offers\n if o[\"price\"] < 150]"
  },
  {
    "term": "d[\"x\"] a d.get(\"x\")",
    "stage": "s0",
    "lesson": "py-syntax",
    "added": "2026-12-16",
    "def": "`d[\"x\"]` rzuca `KeyError`, gdy klucza nie ma. `d.get(\"x\", domyślna)` zwraca wartość domyślną.",
    "fe": "W JS wynikiem jest `undefined`."
  },
  {
    "term": "Co jest fałszem w Pythonie?",
    "stage": "s0",
    "lesson": "py-syntax",
    "added": "2026-12-16",
    "def": "`None`, `False`, `0`, `\"\"` oraz **puste kolekcje**: `[]`, `{}`, `set()`.",
    "fe": "W JS pusta tablica jest prawdą!",
    "code": "if tags:   # są jakieś tagi"
  },
  {
    "term": "def f(x=[])",
    "stage": "s0",
    "lesson": "py-syntax",
    "added": "2026-12-16",
    "def": "Domyślna lista powstaje **raz**, przy definicji, i jest wspólna dla wszystkich wywołań. Używaj `None`.",
    "fe": "W JS powstaje za każdym razem.",
    "code": "def f(x=None):\n    x = [] if x is None else x"
  },
  {
    "term": "list, tuple, set, dict",
    "stage": "s0",
    "lesson": "py-syntax",
    "added": "2026-12-16",
    "def": "**list:** kolejność, można zmieniać. **tuple:** niezmienna. **set:** bez powtórek. **dict:** klucz i wartość.",
    "fe": "Tablica, `readonly` krotka, `Set`, obiekt."
  },
  {
    "term": "@dataclass",
    "stage": "s0",
    "lesson": "py-classes",
    "added": "2026-12-16",
    "def": "Dopisuje konstruktor, porównywanie i czytelny wydruk. **Nie sprawdza typów**, więc tylko dla zaufanych danych.",
    "fe": "Jak `record` w Javie.",
    "code": "@dataclass\nclass Offer:\n    title: str\n    price: float"
  },
  {
    "term": "self",
    "stage": "s0",
    "lesson": "py-classes",
    "added": "2026-12-16",
    "def": "Obiekt, na którym wywołano metodę. Zapisujesz go jawnie jako **pierwszy parametr**.",
    "fe": "Jak `this`."
  },
  {
    "term": "raise … from e",
    "stage": "s0",
    "lesson": "py-classes",
    "added": "2026-12-16",
    "def": "Rzuca własny wyjątek i zachowuje **pierwotną przyczynę** w logach.",
    "fe": "Jak `new Error(msg, { cause: e })`.",
    "code": "except TimeoutError as e:\n    raise ModelTimeout(30) from e"
  },
  {
    "term": "Kolejność bloków except",
    "stage": "s0",
    "lesson": "py-classes",
    "added": "2026-12-16",
    "def": "Python bierze **pierwszy pasujący**. Szczegółowe wyjątki wpisuj wyżej, a przodków niżej."
  },
  {
    "term": "asyncio.gather",
    "stage": "s0",
    "lesson": "py-async",
    "added": "2026-12-16",
    "def": "Uruchamia wiele zadań współbieżnie i zwraca wyniki **w kolejności zadań**.",
    "fe": "`Promise.all`. Z `return_exceptions=True` podobne do `allSettled`.",
    "code": "await asyncio.gather(*tasks)"
  },
  {
    "term": "Semaphore",
    "stage": "s0",
    "lesson": "py-async",
    "added": "2026-12-16",
    "def": "Wpuszcza najwyżej N zadań naraz. Chroni przed błędem **429** od dostawcy modelu.",
    "code": "sem = asyncio.Semaphore(5)\nasync with sem:\n    await ask(offer)"
  },
  {
    "term": "Kiedy async nie pomaga?",
    "stage": "s0",
    "lesson": "py-async",
    "added": "2026-12-16",
    "def": "Przy **obliczeniach**. Jest jeden wątek, więc liczenie i `time.sleep` blokują wszystkich. Async pomaga przy czekaniu.",
    "fe": "Jak długa pętla, która zamraża kartę przeglądarki."
  },
  {
    "term": "Coroutine bez await",
    "stage": "s0",
    "lesson": "py-async",
    "added": "2026-12-16",
    "def": "Wywołanie funkcji `async` **niczego nie zaczyna**, dopóki nie użyjesz `await` albo nie utworzysz zadania.",
    "fe": "W JS Promise rusza od razu."
  },
  {
    "term": "parametrize",
    "stage": "s0",
    "lesson": "py-test",
    "added": "2026-12-16",
    "def": "Jedna funkcja testowa dla wielu danych. Każdy przypadek to **osobny test** w raporcie.",
    "fe": "`test.each`.",
    "code": "@pytest.mark.parametrize(\n    \"raw\", [\"spam\", \"[]\"])"
  },
  {
    "term": "fixture",
    "stage": "s0",
    "lesson": "py-test",
    "added": "2026-12-16",
    "def": "Przygotowuje dane lub obiekt. Test prosi o nią **nazwą parametru**.",
    "fe": "Zastępuje `beforeEach`.",
    "code": "@pytest.fixture\ndef fake_model(): ..."
  },
  {
    "term": "Test a ewaluacja",
    "stage": "s0",
    "lesson": "py-test",
    "added": "2026-12-16",
    "def": "**Test:** mój kod, wynik zawsze taki sam. **Ewaluacja:** jakość modelu, wiele przykładów i odsetek."
  },
  {
    "term": "401 a 403",
    "stage": "s1",
    "lesson": "be-http",
    "added": "2026-12-16",
    "def": "**401:** nie wiem, kim jesteś. **403:** wiem, ale nie masz prawa. Przy 401 pomaga zalogowanie, przy 403 nie."
  },
  {
    "term": "409 Conflict",
    "stage": "s1",
    "lesson": "be-http",
    "added": "2026-12-16",
    "def": "Żądanie jest poprawne, ale **kłóci się z aktualnym stanem**. GearLoot: spóźniony werdykt AI po decyzji człowieka."
  },
  {
    "term": "Klucz idempotencji",
    "stage": "s1",
    "lesson": "be-http",
    "added": "2026-12-16",
    "def": "Unikalny klucz od **klienta**, tworzony przed pierwszą próbą. Serwer po nim rozpoznaje powtórkę i zwraca zapisany wynik."
  },
  {
    "term": "Depends",
    "stage": "s1",
    "lesson": "be-fastapi",
    "added": "2026-12-16",
    "def": "Funkcja, której **wynik dostaje endpoint**: klucz, baza, klient modelu. W teście ją podmieniasz.",
    "fe": "Jak `inject()` w komponencie."
  },
  {
    "term": "Typ parametru w FastAPI",
    "stage": "s1",
    "lesson": "be-fastapi",
    "added": "2026-12-16",
    "def": "To jednocześnie **walidacja wejścia i dokumentacja**. Zła wartość daje 422, zanim ruszy Twoja funkcja.",
    "fe": "Jak `safeParse`, ale z automatu."
  },
  {
    "term": "def czy async def?",
    "stage": "s1",
    "lesson": "be-fastapi",
    "added": "2026-12-16",
    "def": "`async def` tylko z `await`. Zwykłe `def` FastAPI uruchamia w wątku. Wolny kod synchroniczny w `async def` **blokuje cały proces**."
  },
  {
    "term": "JOIN i LEFT JOIN",
    "stage": "s1",
    "lesson": "be-sql",
    "added": "2026-12-16",
    "def": "**JOIN** zostawia tylko pary. **LEFT JOIN** zostawia całą lewą tabelę, a brak pary to NULL.",
    "fe": "Jak `find`, które nic nie znalazło."
  },
  {
    "term": "count(*) po JOIN",
    "stage": "s1",
    "lesson": "be-sql",
    "added": "2026-12-16",
    "def": "Liczy **wiersze, nie rzeczy**. JOIN mnoży wiersze, więc do ofert użyj `count(DISTINCT id)`."
  },
  {
    "term": "Cena indeksu",
    "stage": "s1",
    "lesson": "be-sql",
    "added": "2026-12-16",
    "def": "Szybszy odczyt, **wolniejszy zapis** i dodatkowe miejsce. Najpierw `EXPLAIN ANALYZE`, potem indeks."
  },
  {
    "term": "Seq Scan i Index Scan",
    "stage": "s1",
    "lesson": "be-sql",
    "added": "2026-12-16",
    "def": "**Seq Scan:** baza czyta całą tabelę. **Index Scan:** idzie prosto do wierszy. Przy małej tabeli Seq Scan jest w porządku."
  },
  {
    "term": "Transakcja",
    "stage": "s1",
    "lesson": "be-db",
    "added": "2026-12-16",
    "def": "**Wszystko albo nic.** Błąd cofa całość. Sama nie chroni przed wyścigiem."
  },
  {
    "term": "Wyścig (race condition)",
    "stage": "s1",
    "lesson": "be-db",
    "added": "2026-12-16",
    "def": "Odczyt, cudza zmiana, **zapis na starej podstawie**. Inaczej check-then-act albo TOCTOU.",
    "fe": "Dwie karty zmieniają ten sam localStorage."
  },
  {
    "term": "SELECT … FOR UPDATE",
    "stage": "s1",
    "lesson": "be-db",
    "added": "2026-12-16",
    "def": "**Blokuje wiersz** do końca transakcji. Drugi czeka i widzi świeży stan. Nigdy nie trzymaj blokady podczas wywołania modelu."
  },
  {
    "term": "Numer wersji w wierszu",
    "stage": "s1",
    "lesson": "be-db",
    "added": "2026-12-16",
    "def": "Zapis tylko, gdy wersja się nie zmieniła. Dobry, gdy między odczytem a zapisem **mija dużo czasu**, np. model ocenia treść."
  },
  {
    "term": "Uwierzytelnianie a autoryzacja",
    "stage": "s1",
    "lesson": "be-auth",
    "added": "2026-12-16",
    "def": "**Kim jesteś** a **co Ci wolno na tym zasobie**. Zalogowanie nie daje prawa do cudzych danych."
  },
  {
    "term": "JWT",
    "stage": "s1",
    "lesson": "be-auth",
    "added": "2026-12-16",
    "def": "Dane **podpisane, nie zaszyfrowane**. Każdy je odczyta, nikt nie zmieni bez klucza. Trudno go unieważnić przed czasem."
  },
  {
    "term": "Najmniejsze uprawnienia",
    "stage": "s1",
    "lesson": "be-auth",
    "added": "2026-12-16",
    "def": "Tylko to, czego wymaga zadanie. Przy AI pytaj: **co najgorszego zrobi ten klucz, gdy model da się oszukać?**"
  },
  {
    "term": "Prompt a uprawnienia",
    "stage": "s1",
    "lesson": "be-auth",
    "added": "2026-12-16",
    "def": "**Prompt prosi, uprawnienia wymuszają.** AI w GearLoot nie usunie oferty, bo nie ma takiego endpointu.",
    "fe": "Jak `v-if` wobec kontroli na serwerze."
  },
  {
    "term": "Obraz, kontener, wolumen",
    "stage": "s1",
    "lesson": "be-docker",
    "added": "2026-12-16",
    "def": "**Obraz:** niezmienna paczka. **Kontener:** jednorazowy proces. **Wolumen:** dane, które przetrwają."
  },
  {
    "term": "Zależności przed kodem",
    "stage": "s1",
    "lesson": "be-docker",
    "added": "2026-12-16",
    "def": "W Dockerfile najpierw lockfile i instalacja, potem kod. Zmiana w kodzie **nie unieważnia warstwy** z bibliotekami."
  },
  {
    "term": "localhost w kontenerze",
    "stage": "s1",
    "lesson": "be-docker",
    "added": "2026-12-16",
    "def": "To **on sam**, a nie komputer ani sąsiad. Do bazy łącz się po nazwie usługi: `db:5432`."
  },
  {
    "term": "Limit pamięci kontenera",
    "stage": "s1",
    "lesson": "be-docker",
    "added": "2026-12-16",
    "def": "Chroni **sąsiadów**. Na VPS z 2 GB wyciek w serwisie AI nie może zabrać pamięci bazie."
  },
  {
    "term": "Token",
    "stage": "s2",
    "lesson": "llm-how",
    "added": "2026-12-16",
    "def": "Kawałek tekstu zamieniony na numer. **Jednostka kosztu i kontekstu.** Polski zwykle potrzebuje ich więcej niż angielski."
  },
  {
    "term": "Jak działa LLM?",
    "stage": "s2",
    "lesson": "llm-how",
    "added": "2026-12-16",
    "def": "**Przewiduje następny token** na podstawie kontekstu, w pętli. Nie przeszukuje bazy faktów."
  },
  {
    "term": "Halucynacja",
    "stage": "s2",
    "lesson": "llm-how",
    "added": "2026-12-16",
    "def": "Odpowiedź **prawdopodobna, ale nieprawdziwa**. Pomaga dostarczenie danych i kontrola wyniku, a nie dopisek „nie zmyślaj”."
  },
  {
    "term": "RAG czy fine-tuning?",
    "stage": "s2",
    "lesson": "llm-how",
    "added": "2026-12-16",
    "def": "**RAG** dokłada fakty, które się zmieniają. **Fine-tuning** uczy zachowania: stylu lub formatu."
  },
  {
    "term": "API modelu jest bezstanowe",
    "stage": "s2",
    "lesson": "llm-api",
    "added": "2026-12-16",
    "def": "Model **nie pamięta** poprzedniego żądania. Całą historię wysyłasz za każdym razem.",
    "fe": "Jak zwykły REST, a czat to Twój stan w Pinia."
  },
  {
    "term": "Powód zakończenia",
    "stage": "s2",
    "lesson": "llm-api",
    "added": "2026-12-16",
    "def": "Sprawdź **przed treścią**: koniec, limit tokenów, prośba o narzędzie czy odmowa. Pola: `finish_reason`, `stop_reason`."
  },
  {
    "term": "max_tokens",
    "stage": "s2",
    "lesson": "llm-api",
    "added": "2026-12-16",
    "def": "**Ucina** odpowiedź, a nie prosi o krótszą. Modele myślące zużywają ten limit także na myślenie."
  },
  {
    "term": "Budowa promptu",
    "stage": "s2",
    "lesson": "llm-prompt",
    "added": "2026-12-16",
    "def": "**Rola, zasady, przykłady, format, dane.** Od stałego do zmiennego, bo to pomaga też trafić w cache."
  },
  {
    "term": "Granica z dwóch stron",
    "stage": "s2",
    "lesson": "llm-prompt",
    "added": "2026-12-16",
    "def": "Obok zakazu napisz, **co jest dozwolone**. Sam zakaz broni odrzuci też miecze piankowe."
  },
  {
    "term": "Poprawianie promptu",
    "stage": "s2",
    "lesson": "llm-prompt",
    "added": "2026-12-16",
    "def": "Najpierw **przypadek testowy**, potem jedna zmiana, potem cały zbiór od nowa i nowa wersja.",
    "fe": "Jak test, który najpierw nie przechodzi."
  },
  {
    "term": "Trzy poziomy formatu",
    "stage": "s2",
    "lesson": "llm-struct",
    "added": "2026-12-16",
    "def": "**Prośba:** brak gwarancji. **Tryb JSON:** poprawna składnia. **Schemat:** poprawny kształt. Żaden nie gwarantuje prawdy."
  },
  {
    "term": "Jak API wymusza schemat?",
    "stage": "s2",
    "lesson": "llm-struct",
    "added": "2026-12-16",
    "def": "Przed wyborem tokenu **skreśla niedozwolonych kandydatów**. Model nie może napisać nic spoza schematu.",
    "fe": "Jak `select` zamiast pola tekstowego."
  },
  {
    "term": "Zgadywanie synonimów",
    "stage": "s2",
    "lesson": "llm-struct",
    "added": "2026-12-16",
    "def": "Zamiana `accept` na `approve` naprawia **znaczenie, nie format**. Bezpieczniej oddać sprawę człowiekowi."
  },
  {
    "term": "Tool use",
    "stage": "s2",
    "lesson": "llm-tools",
    "added": "2026-12-16",
    "def": "**Model prosi, Twój kod wykonuje.** Wynik wraca w następnym żądaniu z tym samym `id`.",
    "fe": "Jak `emit` w komponencie: rodzic decyduje."
  },
  {
    "term": "Argumenty narzędzia",
    "stage": "s2",
    "lesson": "llm-tools",
    "added": "2026-12-16",
    "def": "To **obce dane**. Waliduj, a tożsamość użytkownika bierz z sesji, nigdy od modelu."
  },
  {
    "term": "Błąd narzędzia",
    "stage": "s2",
    "lesson": "llm-tools",
    "added": "2026-12-16",
    "def": "Odeślij go modelowi **jako tekst**. Często sam się poprawi. Zawsze ustaw limit kroków."
  },
  {
    "term": "SSE",
    "stage": "s2",
    "lesson": "llm-stream",
    "added": "2026-12-16",
    "def": "Zwykła odpowiedź HTTP, która się nie kończy: linia `data: …` i pusta linia. W jedną stronę, prostsze niż WebSocket."
  },
  {
    "term": "Bufor przy strumieniu",
    "stage": "s2",
    "lesson": "llm-stream",
    "added": "2026-12-16",
    "def": "Sieć tnie dane **w dowolnym miejscu**. Niepełne zdarzenie czeka w buforze na resztę."
  },
  {
    "term": "Prawdziwy „Stop”",
    "stage": "s2",
    "lesson": "llm-stream",
    "added": "2026-12-16",
    "def": "Przerwanie musi **dojść do modelu**: `abort()`, zamknięte połączenie, przerwany generator. Inaczej płacisz dalej."
  },
  {
    "term": "Błąd w połowie strumienia",
    "stage": "s2",
    "lesson": "llm-stream",
    "added": "2026-12-16",
    "def": "Status 200 już poszedł, więc wyślij **zdarzenie błędu**. Tekst zostaje, obok przycisk „Ponów”."
  },
  {
    "term": "Koszt obrazu",
    "stage": "s2",
    "lesson": "llm-vision",
    "added": "2026-12-16",
    "def": "Rośnie z **polem**: połowa boku to ćwierć kosztu. W Claude token to kafelek 28 × 28 pikseli."
  },
  {
    "term": "Napis na zdjęciu",
    "stage": "s2",
    "lesson": "llm-vision",
    "added": "2026-12-16",
    "def": "Model go czyta, więc może być **prompt injection**. Traktuj jak każde obce dane."
  },
  {
    "term": "Obraz: URL czy base64?",
    "stage": "s2",
    "lesson": "llm-vision",
    "added": "2026-12-16",
    "def": "**URL:** lekkie żądanie, ale plik musi być publiczny. **Base64:** działa zawsze, żądanie jest większe.",
    "fe": "Jak `src` w znaczniku `img`."
  },
  {
    "term": "Co ponawiać?",
    "stage": "s2",
    "lesson": "llm-cost",
    "added": "2026-12-16",
    "def": "**Tak:** 429, 5xx, timeout. **Nie:** 400, 401 i ucięta odpowiedź, bo wynik będzie ten sam."
  },
  {
    "term": "Backoff z losowością",
    "stage": "s2",
    "lesson": "llm-cost",
    "added": "2026-12-16",
    "def": "Przerwa **rośnie i jest losowa**. Inaczej wszyscy klienci wracają naraz i przedłużają awarię."
  },
  {
    "term": "Cache promptów",
    "stage": "s2",
    "lesson": "llm-cost",
    "added": "2026-12-16",
    "def": "Pamięta **początek** żądania. Stałe zasady na górze, zmienne dane na końcu. Data na początku psuje wszystko."
  },
  {
    "term": "Model nie działa. Co dalej?",
    "stage": "s2",
    "lesson": "llm-cost",
    "added": "2026-12-16",
    "def": "Kilka prób, ewentualnie zapasowy model, na końcu **człowiek**. Nigdy automatyczne odrzucenie."
  },
  {
    "term": "Zbiór testowy (eval set)",
    "stage": "s3",
    "lesson": "ev-set",
    "added": "2026-12-16",
    "def": "Przypadki z poprawną odpowiedzią ustaloną **zanim** zapytasz model: typowe, graniczne, zakazane i złośliwe.",
    "fe": "Jak lista `expect`, tylko wynik to odsetek."
  },
  {
    "term": "Zbiór odłożony (holdout)",
    "stage": "s3",
    "lesson": "ev-set",
    "added": "2026-12-16",
    "def": "Część przypadków, której **nie podglądasz** przy poprawkach. Pokazuje, czy prompt zna zasadę, czy tylko przykłady."
  },
  {
    "term": "Ile przypadków wystarczy?",
    "stage": "s3",
    "lesson": "ev-set",
    "added": "2026-12-16",
    "def": "Na start ok. 50. Przy 20 wynik 90% może wahać się od 75 do 100%, więc mała poprawa to **szum**."
  },
  {
    "term": "Precision",
    "stage": "s3",
    "lesson": "ev-metrics",
    "added": "2026-12-16",
    "def": "Z tego, co model **zgłosił**, ile było słuszne. Niska = fałszywe alarmy."
  },
  {
    "term": "Recall",
    "stage": "s3",
    "lesson": "ev-metrics",
    "added": "2026-12-16",
    "def": "Z tego, co **naprawdę** było, ile model znalazł. Niski = przeoczenia."
  },
  {
    "term": "Dlaczego trafność kłamie?",
    "stage": "s3",
    "lesson": "ev-metrics",
    "added": "2026-12-16",
    "def": "Gdy 95% ofert jest w porządku, zatwierdzanie wszystkiego daje **95% trafności** i przepuszcza każdą zakazaną."
  },
  {
    "term": "Trzy liczby moderatora",
    "stage": "s3",
    "lesson": "ev-metrics",
    "added": "2026-12-16",
    "def": "**Groźne zatwierdzenia, błędne odrzucenia, eskalacje.** Trzecia pilnuje, żeby model nie oddawał ludziom wszystkiego."
  },
  {
    "term": "Analiza błędów",
    "stage": "s3",
    "lesson": "ev-errors",
    "added": "2026-12-16",
    "def": "Czytaj pomyłki, **opisz każdą jednym zdaniem**, pogrupuj, policz. Dopiero potem jedna zmiana.",
    "fe": "Jak grupowanie błędów w Sentry."
  },
  {
    "term": "Warstwy przyczyny błędu",
    "stage": "s3",
    "lesson": "ev-errors",
    "added": "2026-12-16",
    "def": "**Dane, zasada, prompt, kod, model, zbiór.** Większy model sprawdzaj na końcu."
  },
  {
    "term": "Wynik wzrósł. Co jeszcze sprawdzisz?",
    "stage": "s3",
    "lesson": "ev-errors",
    "added": "2026-12-16",
    "def": "Które przypadki się **zepsuły**. Suma +5 może ukrywać 7 naprawionych i 2 nowe błędy."
  },
  {
    "term": "LLM jako sędzia",
    "stage": "s3",
    "lesson": "ev-judge",
    "added": "2026-12-16",
    "def": "Model ocenia tekst według **jednego kryterium, tak lub nie**, z uzasadnieniem. Co się da, sprawdzaj zwykłym kodem."
  },
  {
    "term": "Jak sprawdzić sędziego?",
    "stage": "s3",
    "lesson": "ev-judge",
    "added": "2026-12-16",
    "def": "Porównaj z oceną człowieka **osobno dla dobrych i złych** tekstów. Ogólne 85% może ukrywać, że nie wykrywa złych."
  },
  {
    "term": "Ewaluacja w CI",
    "stage": "s3",
    "lesson": "ev-ci",
    "added": "2026-12-16",
    "def": "**Mały zestaw** blokuje pull request, **pełny** daje raport. Groźne błędy mają osobny test, bo ogólny próg je ukryje."
  },
  {
    "term": "Co może blokować merge?",
    "stage": "s3",
    "lesson": "ev-ci",
    "added": "2026-12-16",
    "def": "Tylko rzeczy **stabilne**: groźne zatwierdzenie, zły schemat. Mały spadek wyniku ostrzega."
  },
  {
    "term": "Prompt injection",
    "stage": "s3",
    "lesson": "ev-inject",
    "added": "2026-12-16",
    "def": "Obca treść **wydaje modelowi polecenia**. Model widzi jeden ciąg tokenów, więc nie oddzieli ich tak jak baza parametrów.",
    "fe": "Jak XSS: cudzy tekst staje się kodem."
  },
  {
    "term": "Atak pośredni",
    "stage": "s3",
    "lesson": "ev-inject",
    "added": "2026-12-16",
    "def": "Polecenie czeka **w danych**: w opisie, na stronie, na zdjęciu. Ofiarą jest ktoś inny niż autor."
  },
  {
    "term": "Embedding",
    "stage": "s4",
    "lesson": "rag-emb",
    "added": "2026-12-16",
    "def": "Tekst jako **wektor**. Podobne znaczenia leżą blisko, nawet bez wspólnych słów.",
    "fe": "Jak kolor zapisany w RGB."
  },
  {
    "term": "Czego nie łapią embeddingi?",
    "stage": "s4",
    "lesson": "rag-emb",
    "added": "2026-12-16",
    "def": "**Numerów, nazw i negacji.** W teście KX-2047 i KX-2074 miały podobieństwo 0,96."
  },
  {
    "term": "Zmiana modelu embeddingów",
    "stage": "s4",
    "lesson": "rag-emb",
    "added": "2026-12-16",
    "def": "Trzeba **przeliczyć wszystko**. Pytanie i dokumenty muszą przejść przez ten sam model."
  },
  {
    "term": "RAG",
    "stage": "s4",
    "lesson": "rag-chunk",
    "added": "2026-12-16",
    "def": "**Znajdź fragmenty, dołóż do promptu, odpowiedz.** Dla danych, których model nie zna lub które się zmieniają."
  },
  {
    "term": "Chunking",
    "stage": "s4",
    "lesson": "rag-chunk",
    "added": "2026-12-16",
    "def": "Podział dokumentu **według sensu**, nie liczby znaków. Jedna myśl, jeden fragment, zrozumiały bez reszty.",
    "fe": "Jak podział komponentu według odpowiedzialności."
  },
  {
    "term": "Kiedy RAG jest zbędny?",
    "stage": "s4",
    "lesson": "rag-chunk",
    "added": "2026-12-16",
    "def": "Gdy zbiór jest **mały i stały**, a wszyscy widzą wszystko. Wklej całość i skorzystaj z cache."
  },
  {
    "term": "pgvector",
    "stage": "s4",
    "lesson": "rag-pgv",
    "added": "2026-12-16",
    "def": "Typ kolumny wektorowej w **PostgreSQL**. `<=>` to odległość, więc sortujesz rosnąco."
  },
  {
    "term": "HNSW",
    "stage": "s4",
    "lesson": "rag-pgv",
    "added": "2026-12-16",
    "def": "Indeks ze skrótami między sąsiadami. **Szybki, ale przybliżony:** w teście zgadzało się 8 z 10 wyników."
  },
  {
    "term": "Filtr po indeksie wektorowym",
    "stage": "s4",
    "lesson": "rag-pgv",
    "added": "2026-12-16",
    "def": "Indeks daje np. 40 kandydatów, filtr zostawia kilku. Rzadka grupa może dać **0 wyników**. Pomaga doszukiwanie."
  },
  {
    "term": "Dlaczego pgvector, a nie osobna baza?",
    "stage": "s4",
    "lesson": "rag-pgv",
    "added": "2026-12-16",
    "def": "Jedna transakcja, jeden backup, filtry w SQL. Osobna baza przy **bardzo dużej skali**."
  },
  {
    "term": "Wyszukiwanie hybrydowe",
    "stage": "s4",
    "lesson": "rag-hybrid",
    "added": "2026-12-16",
    "def": "**Słowa** trafiają numery i nazwy, **wektory** znaczenie. Słaba metoda potrafi pogorszyć całość, więc mierz."
  },
  {
    "term": "RRF",
    "stage": "s4",
    "lesson": "rag-hybrid",
    "added": "2026-12-16",
    "def": "Łączy rankingi po **miejscu na liście**: suma 1/(k + miejsce). Nie dodawaj surowych wyników, bo mają różne skale."
  },
  {
    "term": "Reranker",
    "stage": "s4",
    "lesson": "rag-hybrid",
    "added": "2026-12-16",
    "def": "Czyta pytanie i tekst **razem** i układa kandydatów. Dokładniejszy i wolniejszy. Nie znajdzie tego, czego nie dostał."
  },
  {
    "term": "Cytowanie w RAG",
    "stage": "s4",
    "lesson": "rag-answer",
    "added": "2026-12-16",
    "def": "Fragmenty mają **stałe id**, a kod sprawdza, czy podane źródło naprawdę było w kontekście."
  },
  {
    "term": "„Nie wiem” w RAG",
    "stage": "s4",
    "lesson": "rag-answer",
    "added": "2026-12-16",
    "def": "To **poprawna odpowiedź**. Sam próg podobieństwa nie wystarcza: pytanie bliskie tematem może nie mieć odpowiedzi."
  },
  {
    "term": "Uprawnienia w RAG",
    "stage": "s4",
    "lesson": "rag-answer",
    "added": "2026-12-16",
    "def": "Warunek w **zapytaniu SQL**, z tożsamością z sesji. W prompcie jest za późno, bo model już widzi dane."
  },
  {
    "term": "RAG daje złą odpowiedź. Od czego zaczniesz?",
    "stage": "s4",
    "lesson": "rag-eval",
    "added": "2026-12-16",
    "def": "Czy właściwy fragment **był w kontekście**? Nie: popraw wyszukiwanie. Tak: popraw prompt lub model.",
    "fe": "Najpierw zakładka Network, potem komponent."
  },
  {
    "term": "Recall@k",
    "stage": "s4",
    "lesson": "rag-eval",
    "added": "2026-12-16",
    "def": "Dla ilu pytań właściwy fragment jest w **pierwszych k** wynikach. Podawaj też k i wielkość bazy."
  },
  {
    "term": "Wierność (faithfulness)",
    "stage": "s4",
    "lesson": "rag-eval",
    "added": "2026-12-16",
    "def": "Czy **każde zdanie wynika ze źródła**. Odpowiedź może być prawdziwa, a mimo to niewierna."
  },
  {
    "term": "Agent",
    "stage": "s5",
    "lesson": "ag-loop",
    "added": "2026-12-16",
    "def": "**Model w pętli z narzędziami**, który sam wybiera następny krok, aż do odpowiedzi lub limitu."
  },
  {
    "term": "Workflow czy agent?",
    "stage": "s5",
    "lesson": "ag-loop",
    "added": "2026-12-16",
    "def": "Umiesz narysować kolejność kroków? **Workflow.** Następny krok zależy od wyniku poprzedniego? Agent."
  },
  {
    "term": "Hamulce agenta",
    "stage": "s5",
    "lesson": "ag-loop",
    "added": "2026-12-16",
    "def": "Limit **kroków, kosztu, czasu i powtórek**. Po limicie zwróć to, co już ustalono."
  },
  {
    "term": "Dobry opis narzędzia",
    "stage": "s5",
    "lesson": "ag-tools",
    "added": "2026-12-16",
    "def": "Co robi, **kiedy użyć**, format argumentów, co przy braku wyników i czego nie umie.",
    "fe": "Jak nazwy propsów zamiast `data` i `opts`."
  },
  {
    "term": "Błąd narzędzia dla agenta",
    "stage": "s5",
    "lesson": "ag-tools",
    "added": "2026-12-16",
    "def": "To **instrukcja na następny krok**: co było źle i co zrobić. Bez śladu stosu."
  },
  {
    "term": "Narzędzie a endpoint",
    "stage": "s5",
    "lesson": "ag-tools",
    "added": "2026-12-16",
    "def": "Narzędzie odpowiada **zadaniu**, nie endpointowi. Odczyt i zapis trzymaj osobno."
  },
  {
    "term": "Context rot",
    "stage": "s5",
    "lesson": "ag-ctx",
    "added": "2026-12-16",
    "def": "Im dłuższy kontekst, tym **gorzej model odnajduje** właściwą informację. Duże okno to zapas, nie magazyn.",
    "fe": "Jak 60 otwartych kart."
  },
  {
    "term": "Cztery sposoby na kontekst",
    "stage": "s5",
    "lesson": "ag-ctx",
    "added": "2026-12-16",
    "def": "**Nie wkładaj, wyczyść, streść, zanotuj.** W streszczeniu zachowaj też obalone hipotezy."
  },
  {
    "term": "Recenzent bez historii autora",
    "stage": "s5",
    "lesson": "ag-ctx",
    "added": "2026-12-16",
    "def": "Uzasadnienia autora **podpowiadają, gdzie nie patrzeć**. Recenzent dostaje tylko zmianę i kryteria."
  },
  {
    "term": "MCP: host, klient, serwer",
    "stage": "s5",
    "lesson": "ag-mcp",
    "added": "2026-12-16",
    "def": "**Host** to aplikacja z AI, **klient** to jej połączenie, **serwer** udostępnia narzędzia."
  },
  {
    "term": "stdio czy HTTP w MCP?",
    "stage": "s5",
    "lesson": "ag-mcp",
    "added": "2026-12-16",
    "def": "**stdio:** lokalnie, klient uruchamia program. **HTTP:** przez sieć, wymaga logowania i limitów."
  },
  {
    "term": "Obcy serwer MCP",
    "stage": "s5",
    "lesson": "ag-mcp",
    "added": "2026-12-16",
    "def": "To **obcy kod** z Twoimi uprawnieniami, a jego opisy i wyniki mogą zawierać atak. Przejrzyj i przypnij wersję."
  },
  {
    "term": "Sam, za zgodą, nigdy",
    "stage": "s5",
    "lesson": "ag-human",
    "added": "2026-12-16",
    "def": "O podziale decydują **odwracalność i skutek**, dopiero potem to, czy agent umie. Nieznana akcja = nie."
  },
  {
    "term": "Dobra zgoda człowieka",
    "stage": "s5",
    "lesson": "ag-human",
    "added": "2026-12-16",
    "def": "Dotyczy **dokładnej treści i adresata**. Zmiana po zgodzie wymaga nowej. Cisza to nie zgoda."
  },
  {
    "term": "Za dużo pytań o zgodę",
    "stage": "s5",
    "lesson": "ag-human",
    "added": "2026-12-16",
    "def": "Ludzie **klikają bez czytania**. Pytaj rzadko, ale przy rzeczach nieodwracalnych."
  },
  {
    "term": "Kiedy drugi agent?",
    "stage": "s5",
    "lesson": "ag-multi",
    "added": "2026-12-16",
    "def": "**Niezależność, równoległość, izolacja.** Gdy nie pasuje żadne, wystarczy jeden."
  },
  {
    "term": "Koszt wielu agentów",
    "stage": "s5",
    "lesson": "ag-multi",
    "added": "2026-12-16",
    "def": "Każdy **płaci za kontekst od nowa**, a przy przekazaniu giną szczegóły.",
    "fe": "Głuchy telefon."
  },
  {
    "term": "LangGraph",
    "stage": "s5",
    "lesson": "ag-fw",
    "added": "2026-12-16",
    "def": "**Stan, węzły, krawędzie.** Daje zapis stanu, wznowienie i pauzę na człowieka.",
    "fe": "Pinia z trwałym zapisem i routerem."
  },
  {
    "term": "Pułapka interrupt()",
    "stage": "s5",
    "lesson": "ag-fw",
    "added": "2026-12-16",
    "def": "Po wznowieniu węzeł rusza **od początku**. Skutki uboczne trzymaj w osobnym węźle."
  },
  {
    "term": "Kiedy framework agentowy?",
    "stage": "s5",
    "lesson": "ag-fw",
    "added": "2026-12-16",
    "def": "Przy **pauzach, wznowieniach i rozgałęzieniach**. Dla jednej pętli wystarczy własny kod."
  },
  {
    "term": "Sześć kroków rozmowy projektowej",
    "stage": "sd",
    "lesson": "sd-method",
    "added": "2026-12-16",
    "def": "**Pytania, liczby, prosty projekt, zagłębienie, awarie i pomiar, podsumowanie.** Podział czasu mówisz na głos na początku."
  },
  {
    "term": "Zakres w trzech zdaniach",
    "stage": "sd",
    "lesson": "sd-method",
    "added": "2026-12-16",
    "def": "Co i dla kogo, czego pierwsza wersja **nie** robi, po czym poznać sukces i jaka jest **najgorsza pomyłka**.",
    "fe": "Jak opis zadania przed pierwszym commitem."
  },
  {
    "term": "Dobrze opowiedziany wybór",
    "stage": "sd",
    "lesson": "sd-method",
    "added": "2026-12-16",
    "def": "**Powód, cena i moment zmiany zdania.** Sama nazwa technologii to za mało."
  },
  {
    "term": "Ile zapytań na sekundę?",
    "stage": "sd",
    "lesson": "sd-numbers",
    "added": "2026-12-16",
    "def": "Doba to ok. **100 tys. sekund**. Milion na dobę to ok. 10 na sekundę. Osobno policz szczyt."
  },
  {
    "term": "Prawo Little’a",
    "stage": "sd",
    "lesson": "sd-numbers",
    "added": "2026-12-16",
    "def": "**Naraz = przybywa na sekundę × czas trwania.** Wolniejszy model zajmuje więcej miejsc przy tym samym ruchu.",
    "fe": "Stoliki w restauracji."
  },
  {
    "term": "Koszt załatwionej sprawy",
    "stage": "sd",
    "lesson": "sd-numbers",
    "added": "2026-12-16",
    "def": "Wywołania **plus** praca człowieka przy reszcie. Droższy model bywa tańszy, gdy rozwiązuje więcej spraw."
  },
  {
    "term": "Drabina rozwiązań AI",
    "stage": "sd",
    "lesson": "sd-design",
    "added": "2026-12-16",
    "def": "**Kod → prompt → RAG → narzędzia → agent.** Wybierz najniższy szczebel, który wystarcza."
  },
  {
    "term": "Granica zaufania",
    "stage": "sd",
    "lesson": "sd-design",
    "added": "2026-12-16",
    "def": "**Model proponuje, kod decyduje.** Tożsamość z sesji, filtr przed wyszukaniem, zgoda na nieodwracalne.",
    "fe": "Jak walidacja na serwerze, choć formularz też sprawdza."
  },
  {
    "term": "Wdrażanie systemu AI",
    "stage": "sd",
    "lesson": "sd-design",
    "added": "2026-12-16",
    "def": "**Zbiór testowy → cień → podpowiedź → samodzielnie.** Każdy krok ma warunek przejścia i szybkie cofnięcie."
  },
  {
    "term": "5 kroków po 95%",
    "stage": "sd",
    "lesson": "sd-design",
    "added": "2026-12-16",
    "def": "Razem ok. **77%**, gdy błąd w jednym psuje całość. Mniej kroków to mniej kłopotów."
  },
  {
    "term": "Wiedza, dane, akcje",
    "stage": "sd",
    "lesson": "sd-case",
    "added": "2026-12-16",
    "def": "Trzy rodzaje spraw asystenta: **RAG**, **narzędzie do odczytu** i **szkic za zgodą**."
  },
  {
    "term": "Jak chronić cudze zamówienia?",
    "stage": "sd",
    "lesson": "sd-case",
    "added": "2026-12-16",
    "def": "Kod bierze użytkownika **z sesji**, nie od modelu. Cudze i nieistniejące dają **ten sam** komunikat."
  },
  {
    "term": "Sprawy rozwiązane bez człowieka",
    "stage": "sd",
    "lesson": "sd-case",
    "added": "2026-12-16",
    "def": "Miara kłamie, gdy klient zrezygnował. Czytaj ją razem z **powrotami w tej samej sprawie**."
  },
  {
    "term": "Zakończenie zadania projektowego",
    "stage": "sd",
    "lesson": "sd-train",
    "added": "2026-12-16",
    "def": "„Wybieram…, bo…. Płacę za to…. Najbardziej niepewne jest…, więc **najpierw to zmierzę**.”"
  },
  {
    "term": "Rozmówca zmienia wymagania",
    "stage": "sd",
    "lesson": "sd-train",
    "added": "2026-12-16",
    "def": "Powiedz, **co się zmienia, a co zostaje**. Dobry projekt zmienia jeden lub dwa elementy."
  }
]
