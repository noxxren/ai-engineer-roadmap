import { picker } from './_lib.js'
const what = (s) => `<mark class="ok">${s}</mark>`, from = (s) => `<mark class="in">${s}</mark>`, cond = (s) => `<mark class="wait">${s}</mark>`
const C = [
  ['Tytuły', `offers.${what('map((o) =&gt; o.title)')}`, `[${what('o["title"]')} ${from('for o in offers')}]`, "['Miecz LARP', 'Tunika', 'Hełm', 'Tarcza']"],
  ['Tylko tanie', `offers.${cond('filter((o) =&gt; o.price &lt; 150)')}.${what('map((o) =&gt; o.title)')}`, `[${what('o["title"]')} ${from('for o in offers')} ${cond('if o["price"] &lt; 150')}]`, "['Miecz LARP', 'Tunika']"],
  ['Słownik cen', `Object.fromEntries(offers.${what('map((o) =&gt; [o.title, o.price])')})`, `{${what('o["title"]: o["price"]')} ${from('for o in offers')}}`, "{'Miecz LARP': 120, 'Tunika': 80, 'Hełm': 350, 'Tarcza': 200}"],
  ['Zbiór statusów', `new Set(offers.${what('map((o) =&gt; o.status)')})`, `{${what('o["status"]')} ${from('for o in offers')}}`, "{'published', 'draft', 'suspended'}  kolejność może być inna"],
]
export default (root) => picker(root.querySelector('#comp'), {
  title: 'JavaScript i Python obok siebie',
  intro: `${what('co robię')} ${from('skąd biorę')} ${cond('które zostawiam')}`,
  items: C.map(([name, js, py, out]) => ({ name, html: `<div class="cell" style="margin-bottom:8px"><b>JavaScript</b><code>${js}</code></div><div class="cell"><b>Python</b><code>${py}</code></div><p class="note"><b>Wynik:</b> <code>${out}</code></p>` })),
})
