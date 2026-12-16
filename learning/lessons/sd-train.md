---
id: sd-train
created: 2026-12-16
minutes: 45
---
## Po co?

Czytanie o projektowaniu przypomina oglądanie filmów o pływaniu. Na rozmowie trzeba jednocześnie myśleć, rysować i mówić, a to osobna umiejętność.

**Cel lekcji:** trzy zadania z rzędu na co najmniej 7/10, ocenione przez drugą osobę albo AI.

## Jak ćwiczyć

```flow Jedno zadanie to jedna sesja
in Losuj | nie czytaj pułapek
pl Mów 30 minut | rysuj, nagrywaj
wait Dopytywanie | 10 minut, jedno pytanie naraz
ok Ocena | karta na 10 punktów
pl Popraw | jedną rzecz, nie wszystkie
```

Minuty w lekcji dotyczą pierwszego zadania. Każde kolejne to osobna sesja.

**Bez AI w trakcie.** Dopiero potem poproś o dopytywanie i ocenę.

> 📓 Załóż stronę „Projektowanie”: data, zadanie, wynik, jedna rzecz do poprawy.

## Pięć zadań

Najpierw wybierz i przećwicz. **Pułapkę otwórz dopiero po swojej próbie.**

### 1. Dokumenty

> „Firma dostaje faktury jako skany od setek dostawców. Zaprojektuj odczyt danych do systemu księgowego.”

<details><summary>Pułapka</summary>

Nikt nie czeka na ekranie, więc po co czat i streaming? Zastanów się, które pola sprawdzi zwykły kod (sumy, numer NIP) i po czym poznasz, że fakturę musi zobaczyć człowiek.
</details>

### 2. Wiedza w firmie

> „Pracownicy nie mogą nic znaleźć w 200 tysiącach dokumentów. Zaprojektuj asystenta wiedzy.”

<details><summary>Pułapka</summary>

Uprawnienia. Kto widzi dokument kadr? Co się stanie, gdy ktoś straci dostęp godzinę temu? Pomyśl też o nieaktualnych i sprzecznych wersjach.
</details>

### 3. Moderacja na dużą skalę

> „Platforma dostaje milion komentarzy dziennie. Zaprojektuj moderację.”

<details><summary>Pułapka</summary>

Policz koszt, gdy każdy komentarz idzie do dużego modelu. Co odsieje tani filtr? Który błąd jest gorszy i dla kogo? Jak odwoła się autor?
</details>

### 4. Recenzent kodu

> „Zaprojektuj AI, które przegląda zmiany w kodzie przed człowiekiem.”

<details><summary>Pułapka</summary>

Fałszywe alarmy. Po dziesięciu zbędnych uwagach nikt nie przeczyta jedenastej. Skąd weźmiesz zmiany ze znanymi błędami, żeby to zmierzyć?
</details>

### 5. Dane w języku naturalnym

> „Dyrektor chce pytać bazę sprzedaży zwykłym językiem. Zaprojektuj to.”

<details><summary>Pułapka</summary>

Zapytanie może się wykonać i dać **złą** liczbę. Kto to zauważy? Pomyśl o koncie tylko do odczytu, limicie czasu, definicji słowa „sprzedaż” i pokazaniu, skąd wziął się wynik.
</details>

## Karta oceny

| Za co | Punkty |
|---|---|
| Pytania zmieniły projekt, zakres jest jasny | 0–2 |
| Liczby z wnioskiem „czyli…” | 0–1 |
| Cała droga od wejścia do wyjścia, bez zbędnych pudełek | 0–2 |
| Wybory z powodem, ceną i odrzuconą opcją | 0–2 |
| Awarie, atak i dostęp do danych | 0–2 |
| Pomiar i wdrażanie po kawałku | 0–1 |

Zero, gdy tematu zabrakło. Maksimum, gdy temat padł **bez podpowiedzi** i z konkretem. To karta na potrzeby kursu, firmy mają własne.

**Poniżej 7?** Powtórz to samo zadanie po przerwie, zanim weźmiesz nowe.

## Oceń tę odpowiedź

```quiz Mocna czy słaba?
{"options": ["Mocna", "Słaba"], "questions": [
["„Użyję trzech agentów: planisty, wykonawcy i krytyka.” Zadanie: przypisać zgłoszenie do działu.", 1, "Wystarczy jeden prompt. Nie padł żaden powód."],
["„Zakładam 3000 faktur miesięcznie, czyli 100 dziennie. Jedna kolejka wystarczy.”", 0, "Założenie, rachunek i wniosek."],
["„Model ma 95% trafności, więc jest dobrze.”", 1, "Nie wiadomo, które 5% i ile kosztuje błąd."],
["„Nie wiem, jak często zmieniają się uprawnienia. Przyjmę, że codziennie, i sprawdzam je przy każdym pytaniu.”", 0, "Niewiedza zamieniona w bezpieczne założenie."]
]}
```

## Zmiana w połowie

Po każdym zadaniu wylosuj jedno utrudnienie i odpowiedz w dwie minuty.

```picker Rozmówca mówi nagle…
[["Budżet", "<div class='cell bad'><b>„Mamy dziesięć razy mniej pieniędzy.”</b></div><p class='note'>Mów w kolejności: co nie psuje jakości, co psuje trochę, z czego rezygnuję.</p>"],
["Dane", "<div class='cell wait'><b>„Dane nie mogą opuścić naszej serwerowni.”</b></div><p class='note'>Co to zmienia w wyborze modelu, jakości i kosztach? Dopytaj, czy chodzi o prawo, czy o zwyczaj.</p>"],
["Czas", "<div class='cell wait'><b>„Odpowiedź musi być w pół sekundy.”</b></div><p class='note'>Co da się policzyć wcześniej? Czy to na pewno zadanie dla dużego modelu?</p>"],
["Jakość", "<div class='cell bad'><b>„Testy były dobre, a użytkownicy narzekają.”</b></div><p class='note'>Czym różni się zbiór testowy od prawdziwych pytań? Od czego zaczniesz czytanie?</p>"]]
```

## Sześć najczęstszych wpadek

1. Technologia przed pytaniami.
2. Agent, bo modnie.
3. Cisza przy rysowaniu.
4. Liczby bez wniosku.
5. „Dodam to do prompta” jako zabezpieczenie.
6. Brak odpowiedzi na „skąd wiesz, że działa?”.

Przesłuchaj nagranie i policz, ile z nich słychać.

## Poproś AI o rolę rozmówcy

```text Polecenie do wklejenia
Jesteś doświadczonym inżynierem i prowadzisz ze mną rozmowę
projektową na stanowisko AI Engineer. Zadanie: [wklej].
Zasady:
- Zadawaj jedno pytanie naraz i czekaj na odpowiedź.
- Nie podpowiadaj i nie chwal w trakcie.
- Gdy mówię ogólnikami, dopytaj o konkret.
- W połowie zmień jedno wymaganie.
- Na końcu oceń mnie według karty: [wklej tabelę].
  Do każdego punktu zacytuj moje słowa.
- Wskaż jedną rzecz do poprawy.
```

Wymóg cytatu jest ważny. Bez niego AI chętnie wystawi dobrą ocenę za samo staranie.

## Ćwiczenie: trzy z rzędu

1. Wybierz zadanie inne niż 4, żeby nie zaczynać od najłatwiejszego dla siebie.
2. Pełna sesja: 30 minut, dopytywanie, karta.
3. Zapisz jedną rzecz do poprawy i pilnuj jej w następnym zadaniu.
4. Co najmniej jedną sesję zrób z człowiekiem, najlepiej z kimś technicznym.
5. Jedno zadanie opowiedz po angielsku.

**Gotowe, gdy:**
- trzy kolejne zadania mają co najmniej 7/10,
- w żadnym nie ma zera za awarie ani za pomiar,
- utrudnienie w połowie nie wywraca projektu, tylko zmienia jeden lub dwa elementy.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**Zakończenie każdego zadania:** „Podsumowując: wybieram **[rozwiązanie]**, bo **[powód]**. Płacę za to **[cena]**. Najbardziej niepewne jest **[założenie]**, więc sprawdzę je najpierw przez **[pomiar]**”.

</div>

<details><summary>Co, gdy rozmówca się nie zgadza?</summary>

Dopytaj o powód. Jeśli jest nowa informacja, zmień projekt i powiedz dlaczego. Jeśli to inna ocena ryzyka, nazwij kompromis i broń wyboru spokojnie. Zmiana zdania z powodem to zaleta.
</details>

<details><summary>A jeśli to zadanie domowe, a nie rozmowa?</summary>

Te same sześć kroków w README: zakres, założenia, schemat, wybory z ceną, wyniki pomiaru i lista „czego nie zrobiłem lub nie zrobiłam”. Małe i zmierzone wygrywa z dużym i niesprawdzonym.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- Najpierw próba, potem pułapka.
- Mówię **cały czas**, także gdy liczę.
- Każda sesja: **jedna** rzecz do poprawy.
- Koniec: **wybór, powód, cena, co sprawdzę**.
</details>

## 🎬 Film i źródła

Nie dokładam filmu. W tej lekcji liczy się mówienie, a filmy z czterech wcześniejszych wystarczą jako wzór.

- [Hello Interview: przebieg rozmowy](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)
- [Claude: przewodnik po czacie obsługi klienta](https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat)

**Dalej:** Rozmowa generalna. Napisz „przepytaj mnie z projektowania systemów AI”.
