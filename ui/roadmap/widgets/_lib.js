// Wspólne elementy lekcji. Treść pochodzi z plików repo, więc może zawierać HTML.

/** Quiz z natychmiastową odpowiedzią. questions: [treść, numer poprawnej opcji od 0, wyjaśnienie] */
// `kod` w treści pytań zamienia na <code>
const md = (s) => s.replace(/`([^`]+)`/g, '<code>$1</code>')

export function quiz(w, { title, options, questions }) {
  let i = 0, good = 0
  const ask = () => {
    if (i === questions.length) {
      w.innerHTML = `<h4>Wynik: ${good} z ${questions.length}</h4><p>${good === questions.length ? 'Masz to. Teraz wytłumacz na głos, dlaczego.' : 'Przeczytaj jeszcze raz wyjaśnienia i spróbuj ponownie.'}</p><button class="btn" type="button">Od początku</button>`
      w.querySelector('button').onclick = () => { i = good = 0; ask() }
      return
    }
    const [text, right, why] = [md(questions[i][0]), questions[i][1], md(questions[i][2])]
    w.innerHTML = `<h4>${title}</h4><p class="score">${i + 1} z ${questions.length}</p><p>${text}</p><div class="opts">${options.map((o, k) => `<button class="btn" type="button" data-k="${k}">${o}</button>`).join('')}</div><div class="fb" role="status"></div>`
    w.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const hit = +b.dataset.k === right
      good += hit
      w.querySelectorAll('[data-k]').forEach((x) => { x.disabled = true })
      w.querySelector('.fb').innerHTML = `<div class="cell ${hit ? 'ok' : 'bad'}"><b>${hit ? 'Tak' : 'Nie tym razem'}: ${options[right]}</b>${why}</div><p style="margin:12px 0 0"><button class="btn" type="button">${i + 1 === questions.length ? 'Pokaż wynik' : 'Następne'}</button></p>`
      const next = w.querySelector('.fb button')
      next.onclick = () => { i++; ask(); w.querySelector('button').focus() }
      next.focus()
    })
  }
  ask()
}

/** Przełącznik widoków. items: { name, html } */
export function picker(w, { title, intro = '', items }) {
  w.innerHTML = `<h4>${title}</h4>${intro ? `<p>${intro}</p>` : ''}<div class="opts" role="group" aria-label="${title}">${items.map((x, i) => `<button class="btn" type="button" data-i="${i}">${x.name}</button>`).join('')}</div><div class="view" aria-live="polite"></div>`
  const show = (i) => {
    w.querySelector('.view').innerHTML = items[i].html
    w.querySelectorAll('[data-i]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)))
  }
  w.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => show(+b.dataset.i) })
  show(0)
}
