import { quiz } from './_lib.js'
export default (root) => quiz(root.querySelector('#kind'), {
  title: 'Jak to sprawdzisz?', options: ['Zwykły test', 'Ewaluacja'],
  questions: [
    ['Odpowiedź bez pola <code>verdict</code> kończy się eskalacją.', 0, 'To reguła w Twoim kodzie. Podajesz złą odpowiedź i zawsze oczekujesz tego samego.'],
    ['Nowy prompt rzadziej przepuszcza zakazane oferty.', 1, 'Słowo „rzadziej” mówi wszystko: potrzebujesz wielu przykładów i porównania odsetków.'],
    ['Po dwóch przekroczeniach czasu system przestaje ponawiać.', 0, 'Atrapa rzuca błąd, a Ty liczysz wywołania. Prawdziwy model jest zbędny.'],
    ['Powód odrzucenia jest zrozumiały dla sprzedawcy.', 1, 'Nie da się tego zapisać jednym <code>assert</code>. Ocenia człowiek albo model jako sędzia.'],
    ['Za długi powód jest skracany do 1000 znaków.', 0, 'Długość tekstu to warunek jednoznaczny.'],
  ],
})
