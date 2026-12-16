// Symulacja: 12 zapytań o różnym czasie trwania, kolejka jak w asyncio.Semaphore
const D = [1.2, 0.8, 1.5, 0.6, 1.1, 0.9, 1.4, 0.7, 1.0, 1.3, 0.8, 1.1], PROVIDER = 6
const plan = (limit) => {
  const free = Array(limit).fill(0)
  return D.map((d) => { const k = free.indexOf(Math.min(...free)), s = free[k]; free[k] = s + d; return { s, d } })
}
export default (root) => {
  const w = root.querySelector('#lanes'), total = D.reduce((a, b) => a + b)
  w.innerHTML = `<h4>12 zapytań do modelu</h4><label>Limit naraz: <b class="v"></b><input type="range" min="1" max="12" value="3" style="width:100%"></label><svg viewBox="0 0 640 250" role="img" aria-label="Oś czasu 12 zapytań" style="display:block;width:100%;margin:10px 0"></svg><p class="note" aria-live="polite"></p>`
  const draw = () => {
    const n = +w.querySelector('input').value, p = plan(n), end = Math.max(...p.map((x) => x.s + x.d)), over = n > PROVIDER
    w.querySelector('.v').textContent = n
    w.querySelector('svg').innerHTML = p.map((x, i) => `<rect class="${over && i >= PROVIDER && x.s === 0 ? 'bad' : 'in'}" x="${x.s / total * 636 + 2}" y="${i * 20 + 4}" width="${Math.max(6, x.d / total * 636 - 2)}" height="14"/>`).join('')
    w.querySelector('.note').innerHTML = `Całość: <b>${end.toFixed(1).replace('.', ',')} s</b> zamiast ${total.toFixed(1).replace('.', ',')} s po kolei. ` + (over ? `Dostawca w tym przykładzie pozwala na ${PROVIDER} naraz, więc czerwone zapytania dostaną błąd 429.` : n === 1 ? 'Limit 1 to zwykła pętla.' : 'Zauważ, że kolejne zapytanie rusza, gdy tylko zwolni się miejsce.')
  }
  w.querySelector('input').oninput = draw
  draw()
}
