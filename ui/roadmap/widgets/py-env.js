import { picker } from './_lib.js'
const F = [
  ['pyproject.toml', 'Opis projektu: nazwa, wersja Pythona, zależności z zakresem wersji.', 'ok', 'Tak', 'Projekt przestaje istnieć. To jedyny plik, którego uv nie odtworzy.'],
  ['uv.lock', 'Dokładne wersje wszystkich pakietów, także pośrednich.', 'ok', 'Tak', 'uv utworzy nowy, ale mogą się w nim znaleźć nowsze wersje. Stąd biorą się niespodzianki.'],
  ['.venv/', 'Zainstalowane pakiety i Python tego projektu.', 'bad', 'Nigdy', 'Nic złego. Następne <code>uv run</code> odtworzy folder z pliku lock.'],
  ['.python-version', 'Wersja Pythona dla projektu, np. 3.13. Jak <code>.nvmrc</code>.', 'ok', 'Tak', 'uv wybierze wersję pasującą do <code>pyproject.toml</code>, niekoniecznie tę samą.'],
  ['src/moderator/', 'Twój kod. Folder z <code>__init__.py</code> to pakiet, który importujesz.', 'ok', 'Tak', 'Tracisz kod. Dlatego jest w Gicie.'],
]
export default (root) => picker(root.querySelector('#files'), {
  title: 'Kliknij plik',
  items: F.map(([name, what, cls, git, del]) => ({ name, html: `<div class="two"><div class="cell in"><b>Co to jest</b>${what}</div><div class="cell ${cls}"><b>Do Gita?</b>${git}</div></div><p class="note"><b>Gdy usuniesz:</b> ${del}</p>` })),
})
