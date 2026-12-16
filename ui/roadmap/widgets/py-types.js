// Wyniki z prawdziwego uruchomienia: Python 3.13, Pydantic 2.14 (2026-12-16)
const CASES = [
  { name: 'Poprawny', raw: '{"verdict": "approve",\n "reason": "Replika LARP"}', ok: true, mid: "verdict='approve'", out: 'approve', note: 'Wszystko się zgadza, więc werdykt idzie dalej.' },
  { name: 'Inna nazwa pola', raw: '{"answer": "accept",\n "reason": "Wygląda dobrze"}', mid: 'missing', loc: 'verdict', out: 'escalate', note: 'Poprawny JSON, ale bez umówionego pola. Dzisiejszy parser w n8n zamieniłby to na „approve”.' },
  { name: 'Inna wartość', raw: '{"verdict": "accept"}', mid: 'literal_error', loc: 'verdict', out: 'escalate', note: '„accept” nie jest na liście dozwolonych wartości, nawet jeśli człowiek wie, o co chodziło.' },
  { name: 'Zwykły tekst', raw: 'Oto mój werdykt: approve', mid: 'json_invalid', loc: 'cała odpowiedź', out: 'escalate', note: 'Model odpowiedział zdaniem. To w ogóle nie jest JSON.' },
  { name: 'Za długi powód', raw: '{"verdict": "reject",\n "reason": "aaa… (1200 znaków)"}', mid: 'string_too_long', loc: 'reason', out: 'escalate', note: 'Sam werdykt jest poprawny, ale powód przekracza limit. Eskalować czy skrócić powód? To Twoja decyzja w ćwiczeniu.' },
  { name: 'Pole nadmiarowe', raw: '{"verdict": "approve",\n "pewnosc": 0.31}', ok: true, mid: "verdict='approve'", out: 'approve', note: 'Przeszło, a „pewnosc” zniknęła bez śladu. Model był niepewny, a Ty się o tym nie dowiesz.' },
]
export default (root) => {
  const w = root.querySelector('#gate')
  w.innerHTML = `<h4>Co przepuści bramka?</h4><p>Wybierz odpowiedź modelu i zgadnij wynik, zanim spojrzysz na prawą stronę.</p>
    <div class="opts" role="group" aria-label="Odpowiedź modelu">${CASES.map((c, i) => `<button class="btn" type="button" data-i="${i}">${c.name}</button>`).join('')}</div>
    <div aria-live="polite"><div class="pipe"><div class="cell in"><b>Odpowiedź modelu</b><code class="r"></code></div><i aria-hidden="true">→</i><div class="cell m"></div><i aria-hidden="true">→</i><div class="cell o"></div></div><p class="note"></p></div>`
  const show = (i) => {
    const c = CASES[i], q = (s) => w.querySelector(s)
    q('.r').textContent = c.raw
    q('.m').className = 'cell m ' + (c.ok ? 'ok' : 'bad')
    q('.m').innerHTML = `<b>${c.ok ? 'Pasuje' : 'ValidationError'}</b><code>${c.mid}</code>${c.loc ? `<br>miejsce: ${c.loc}` : ''}`
    q('.o').className = 'cell o ' + (c.ok ? 'ok' : 'wait')
    q('.o').innerHTML = `<b>${c.out}</b>${c.ok ? 'werdykt trafia do API' : 'decyduje moderator'}`
    q('.note').textContent = c.note
    w.querySelectorAll('[data-i]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)))
  }
  w.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i) })
  show(0)
}
