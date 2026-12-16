---
id: py-env
created: 2026-12-16
minutes: 25
widget: true
---
## Po co?

Znasz „u mnie działa”. W Pythonie zdarza się częściej, bo pakiety zainstalowane globalnie są wspólne dla wszystkich projektów.

**Cel lekcji:** projekt, który na czystym komputerze rusza jedną komendą. Robi to **uv**: zastępuje `npm`, `nvm` i `npx` naraz.

## Rozgrzewka

Projekt A potrzebuje biblioteki w wersji 1, projekt B w wersji 2. W Node to żaden problem. Dlaczego?

<details><summary>Odpowiedź</summary>

Bo każdy projekt ma własny folder `node_modules`. Python sam z siebie tak nie działa: pakiet trafia do wspólnego miejsca. Dlatego powstały **środowiska wirtualne**, czyli folder `.venv` w każdym projekcie.
</details>

## Most z frontendu

| Znasz | uv |
|---|---|
| `npm init` | `uv init moderator` |
| `npm install zod` | `uv add pydantic` |
| `npm install -D vitest` | `uv add --dev pytest` |
| `npm run dev` | `uv run moderator` |
| `npx eslint` | `uvx ruff` |
| `nvm install` | `uv python install` |
| `package.json`, `package-lock.json` | `pyproject.toml`, `uv.lock` |
| `node_modules/` | `.venv/` |

**Gdzie analogia się kończy:** `uv run` przed startem sam sprawdza środowisko i instaluje, czego brakuje. Osobne `install` zwykle nie jest potrzebne.

## Instalacja

Jedna komenda w PowerShell, potem **otwórz nowy terminal**:

```powershell Zainstaluj uv
winget install --id=astral-sh.uv -e
```

```powershell Sprawdź wersję
uv --version
```

Samego Pythona nie musisz instalować. Gdy go brakuje, uv go pobierze. `--python 3.13` w poleceniu niżej ustala wersję, na której sprawdzono lekcje. Bez tego dostaniesz najnowszą.

## Pierwszy projekt

W głównym folderze tego repo utwórz `exercises`, a w nim projekt, z którego skorzystają następne lekcje:

```powershell Załóż i uruchom projekt
mkdir exercises
cd exercises
uv init --python 3.13 moderator
cd moderator
uv run moderator
```

<details><summary>Wynik</summary>

```text
Hello from moderator!
```
</details>

Kod leży w `src/moderator/__init__.py`. Komenda `uv run moderator` wywołuje z niego funkcję `main`, bo tak mówi wpis w `pyproject.toml`.

**Uwaga na starsze poradniki:** wcześniejsze wersje uv tworzyły plik `main.py` w głównym folderze. Ta lekcja opisuje uv 0.13.

## Co jest w projekcie?

<div class="widget" id="files"></div>

## Jak działa `uv run`

<figure>
<div class="scroll">
<svg viewBox="0 0 720 250" role="img" aria-label="uv run czyta pyproject.toml i uv.lock, odtwarza folder .venv i uruchamia program">
<defs><marker id="u1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>
<rect class="in" x="10" y="20" width="190" height="70"/><text class="b" x="105" y="50" text-anchor="middle">pyproject.toml</text><text class="s" x="105" y="72" text-anchor="middle">czego chcę</text>
<rect class="in" x="10" y="120" width="190" height="70"/><text class="b" x="105" y="150" text-anchor="middle">uv.lock</text><text class="s" x="105" y="172" text-anchor="middle">dokładne wersje</text>
<rect class="pl" x="265" y="70" width="190" height="70"/><text class="b" x="360" y="100" text-anchor="middle">.venv</text><text class="s" x="360" y="122" text-anchor="middle">odtwarzany w razie braku</text>
<rect class="ok" x="520" y="70" width="190" height="70"/><text class="b" x="615" y="100" text-anchor="middle">Program działa</text><text class="s" x="615" y="122" text-anchor="middle">wszędzie tak samo</text>
<path class="ln" d="M202 55L261 90" marker-end="url(#u1)"/><path class="ln" d="M202 155L261 120" marker-end="url(#u1)"/><path class="ln" d="M457 105H516" marker-end="url(#u1)"/>
<text class="s" x="105" y="225" text-anchor="middle">w Gicie</text><text class="s" x="360" y="225" text-anchor="middle">nigdy w Gicie</text>
</svg>
</div>
<figcaption>Do repozytorium trafia przepis, a nie gotowe ciasto.</figcaption>
</figure>

> 📓 Narysuj ten schemat i obok wpisz odpowiedniki z npm.

## 🎭 GearLoot

<div class="gl">

### Dlaczego ten temat nie ma maski

Samo środowisko to nie jest historia na rozmowę. Jest fundamentem: serwis moderacji w Pythonie zacznie się od `uv init` i pliku `uv.lock`.

### Co z tego wyniknie później

Kontener serwisu zainstaluje wersje dokładnie z `uv.lock`. Aktualizacja biblioteki będzie wtedy widoczną zmianą w pull requeście, a nie niespodzianką przy wdrożeniu.

</div>

## Ćwiczenie: czysty komputer

W projekcie `moderator`:

1. Dodaj `pydantic` jako zależność i `pytest` jako deweloperską.
2. Znajdź oba wpisy w `pyproject.toml`. Czym się różni ich miejsce?
3. Usuń folder `.venv` i uruchom projekt.

**Gotowe, gdy:**
- program ruszył po usunięciu `.venv`, bez ręcznej instalacji,
- umiesz powiedzieć, które pliki wysyłasz do Gita,
- wyjaśniasz różnicę między `pyproject.toml` a `uv.lock`.

<details><summary>Podpowiedź</summary>

Komendy są w karcie „Most z frontendu”. Po usunięciu `.venv` przeczytaj, co uv wypisuje przy starcie.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**15 sekund:** „Używam uv. Zależności mam w pyproject, dokładne wersje w pliku lock, a środowisko odtwarza się samo. Nowa osoba klonuje repo i uruchamia jedną komendę”.

</div>

<details><summary>Po co środowisko wirtualne?</summary>

Żeby projekty nie dzieliły pakietów. Każdy ma własny zestaw wersji, a globalny Python zostaje nietknięty.
</details>

<details><summary>Dlaczego uv, a nie pip?</summary>

`pip` tylko instaluje pakiety. Wersję Pythona, środowisko i plik lock trzeba ogarnąć osobno. uv robi to jednym narzędziem i jest szybki. `pip` nadal warto rozpoznawać, bo jest w wielu projektach.
</details>

## Sprawdź się

<details><summary>1. Kolega ma inną wersję biblioteki niż Ty. Czego zabrakło w repo?</summary>

Pliku `uv.lock`. Sam `pyproject.toml` podaje zakres, np. `>=2.14.4`, a nie konkretną wersję.
</details>

<details><summary>2. Uruchamiasz <code>python plik.py</code> i widzisz <code>ModuleNotFoundError</code>. Dlaczego?</summary>

To globalny Python, który nie zna pakietów z `.venv`. Uruchom `uv run python plik.py`.
</details>

## 📓 Do zeszytu

- Tabelka: 5 komend npm i ich odpowiedniki.
- Co do Gita, a co nie.

<details><summary>Ściąga</summary>

- **`.venv`:** pakiety jednego projektu, jak `node_modules`.
- **`pyproject.toml`:** opis projektu i zakresy wersji.
- **`uv.lock`:** dokładne wersje. Commituj.
- **`uv run`:** odtwarza środowisko i uruchamia.
</details>

## 🎬 Film i źródła

<div data-yt="AMdG7IjgSPM" data-title="Python Tutorial: UV - A Faster, All-in-One Package Manager" data-author="Corey Schafer" data-min="27" data-watch="Od 5:10 do 16:00: zakładanie projektu, dodawanie pakietów, usuwanie .venv. Początek pokazuje stary sposób z pip. Film jest z 2025 roku, więc zobaczysz main.py zamiast folderu src."></div>

- [uv: projekty](https://docs.astral.sh/uv/guides/projects/)
- [uv: instalacja](https://docs.astral.sh/uv/getting-started/installation/)

**Dalej:** lekcja „Składnia i kolekcje” w tym samym projekcie.
