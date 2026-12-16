import { picker } from './_lib.js'
const ROWS = [['try:', 'moderate(offer)'], ['except ModelTimeout:', 'ponów, najwyżej 2 razy'], ['except ModerationError:', 'przekaż człowiekowi']]
const E = [
  ['ModelTimeout', 1, 'Najbardziej szczegółowy pasujący <code>except</code> stoi wyżej, więc wygrywa.'],
  ['BadResponse', 2, 'To podklasa <code>ModerationError</code>, dlatego łapie ją blok przodka. Ponawianie bez zmiany promptu zwykle niewiele da.'],
  ['ModelRefusal', 2, 'Model odmówił oceny. Ponowne pytanie da raczej ten sam wynik, więc decyduje człowiek.'],
  ['KeyError', -1, 'To błąd w Twoim kodzie, np. literówka w nazwie pola. Nikt go nie łapie i <b>tak ma być</b>: zobaczysz go w logach, zamiast szukać winy w modelu.'],
]
export default (root) => picker(root.querySelector('#catch'), {
  title: 'Który błąd wystąpił?',
  items: E.map(([name, hit, note]) => ({ name, html: ROWS.map(([a, b], i) => `<div class="cell ${i === hit ? 'ok' : ''}" style="margin-bottom:6px"><code>${a}</code> ${b}${i === hit ? ' <b style="display:inline">← tutaj</b>' : ''}</div>`).join('') + (hit < 0 ? '<div class="cell bad"><b>Nieobsłużony</b>Program się zatrzymuje, a w logu jest pełny ślad błędu.</div>' : '') + `<p class="note">${note}</p>` })),
})
