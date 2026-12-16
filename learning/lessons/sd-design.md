---
id: sd-design
created: 2026-12-16
minutes: 45
---
## Po co?

Dwa pytania padają prawie zawsze: „Dlaczego nie agent?” i „Co, gdy model się pomyli?”. Pierwsze sprawdza, czy umiesz wybrać **prostsze** rozwiązanie. Drugie, czy myślisz o produkcie, a nie o pokazie.

**Cel lekcji:** przy każdym pudełku na schemacie mówisz, po co jest, co odpadło i co się stanie, gdy padnie.

## Rozgrzewka

Każdy krok agenta udaje się w 95% przypadków. Kroków jest pięć, a błąd w jednym psuje całość. Jaka jest szansa powodzenia?

<details><summary>Odpowiedź</summary>

0,95 do piątej potęgi, czyli ok. **77%**. Przy dziesięciu krokach 60%. To uproszczenie, bo agent czasem naprawia własny błąd, ale pokazuje, dlaczego mniej kroków to mniej kłopotów.
</details>

## Drabina rozwiązań

```flow Wchodź wyżej dopiero, gdy niższy szczebel nie wystarcza
ok Zwykły kod | reguła da się zapisać
pl Jeden prompt | trzeba rozumieć tekst

pl RAG | potrzebna wiedza z dokumentów
pl Narzędzia | dane na żywo lub akcje
bad Agent | kolejność kroków nieznana
```

Każdy szczebel dokłada koszt, czas i miejsca, w których coś się zepsuje. Szczeble można też łączyć: kod odsiewa proste przypadki, a model dostaje resztę.

> 📓 Narysuj drabinę i dopisz przy każdym szczeblu jedno zdanie: „wchodzę tu, gdy…”.

## Który szczebel?

```quiz Najniższy, który wystarczy
{"options": ["Kod", "Prompt", "RAG", "Narzędzia", "Agent"], "questions": [
["Odrzucenie formularza bez numeru zamówienia.", 0, "Jeden warunek. Model byłby droższy i mniej pewny."],
["Przypisanie zgłoszenia do jednego z sześciu działów.", 1, "Trzeba rozumieć tekst, ale opis działów mieści się w prompcie."],
["Odpowiedzi na podstawie 3000 stron instrukcji.", 2, "Za dużo na każdy prompt, a potrzebne są źródła."],
["„Gdzie jest moja paczka?”", 3, "Stan zmienia się co godzinę. Pytasz system zamówień, a nie dokumenty."],
["Ustalenie przyczyny awarii na podstawie logów z wielu usług.", 4, "Następny krok zależy od tego, co było w poprzednim."]
]}
```

## Od razu czy w tle?

| | Od razu | W tle |
|---|---|---|
| Kiedy | człowiek czeka na ekranie | wynik może przyjść później |
| Technika | streaming, przycisk „Stop” | kolejka, stan „w trakcie” |
| Awaria modelu | trzeba coś pokazać teraz | ponowienie, nikt nie widzi |
| Cena | zwykła | u części dostawców taniej w paczkach |

Jeśli zadanie na to pozwala, **wybierz tło**. Znika najtrudniejszy problem, czyli czekający człowiek.

## Granice zaufania

```flow Model proponuje, kod decyduje
bad Niezaufane | pytanie, dokumenty, zdjęcia
in Model | zwraca propozycję
ok Twój kod | sprawdza schemat, uprawnienia, limity
pl System | baza, płatności, mail
```

Narysuj na schemacie linię i powiedz: „Wszystko po lewej może zawierać atak”. Trzy zasady:

1. **Tożsamość z sesji**, nigdy z tekstu ani od modelu.
2. **Filtr uprawnień przed wyszukaniem**, a nie po odpowiedzi.
3. **Nieodwracalne akcje za zgodą**, sprawdzaną w kodzie.

## Plan na awarie

Przejdź po schemacie palcem i przy każdym pudełku zapytaj „co, jeśli?”.

```picker Wybierz awarię
[["Model nie odpowiada", "<div class='cell wait'><b>Ponów 2–3 razy, potem plan B</b></div><p class='note'>Plan B to człowiek, kolejka albo uczciwy komunikat. Zapasowy model tylko wtedy, gdy przeszedł ten sam zbiór testowy.</p>"],
["Zły format", "<div class='cell wait'><b>Walidacja, jedna poprawka, eskalacja</b></div><p class='note'>Nigdy nie zgaduj brakującego pola.</p>"],
["Pewna siebie bzdura", "<div class='cell bad'><b>Najgroźniejsza, bo nic nie świeci na czerwono</b></div><p class='note'>Wymagaj źródła, sprawdzaj je kodem, pozwól odpowiedzieć „nie wiem” i kontroluj losową próbkę.</p>"],
["Atak w treści", "<div class='cell bad'><b>Załóż, że czasem się uda</b></div><p class='note'>Ogranicz skutek: wąskie narzędzia, uprawnienia użytkownika, zgoda człowieka.</p>"],
["Dwa razy to samo", "<div class='cell wait'><b>Klucz idempotencji lub unikalny indeks</b></div><p class='note'>Ponowienie nie może wysłać drugiego maila ani zwrócić pieniędzy dwa razy.</p>"],
["Nagły rachunek", "<div class='cell wait'><b>Limit na użytkownika i dzienny</b></div><p class='note'>Alarm przed limitem, a nie po nim.</p>"]]
```

## Wdrażanie po kawałku

```flow Każdy krok ma warunek przejścia
pl Zbiór testowy | znasz wynik przed startem
pl Cień | model ocenia, nikt nie widzi
wait Podpowiedź | człowiek zatwierdza
ok Samodzielnie | tylko proste przypadki
```

Cofnięcie musi być jednym przełącznikiem. Powiedz też, **co zatrzyma** wdrożenie, np. jedna groźna pomyłka w próbce.

## Trzy warstwy pomiaru

| Warstwa | Przykład | Kiedy |
|---|---|---|
| Składnik | recall@5 wyszukiwania | przy każdej zmianie |
| Całość | odsetek poprawnych odpowiedzi | przed wdrożeniem |
| Biznes | sprawy rozwiązane bez człowieka | na produkcji |

Sam wynik biznesowy nie powie, co naprawić. Sam recall nie powie, czy komuś to pomogło.

## 🎭 GearLoot

<div class="gl">

### Szczebel i powód

**Jeden prompt ze zdjęciami**, uruchamiany przez workflow. Zasady mieszczą się w prompcie, więc RAG jest zbędny. Kroki są stałe, więc agent też.

### Od razu czy w tle

W tle. Sprzedawca i tak czeka na akceptację, więc kilka minut nie robi różnicy, a awaria modelu nie blokuje dodania oferty.

### Granica zaufania

AI ma osobny klucz, może wydać jeden z trzech werdyktów i nie może usuwać. Gdy człowiek był pierwszy, serwer odpowiada 409.

### Uczciwe luki

- Nie ma zbioru testowego ani fazy cienia.
- Krótka awaria modelu oddaje oferty ludziom na 24 godziny.

Powiedz o nich pierwszy lub pierwsza. To pokazuje, że umiesz ocenić własny projekt.

</div>

## Ćwiczenie: obrona schematu

Zadanie: **„System czyta przychodzące CV i pomaga rekruterowi.”**

1. Wybierz szczebel drabiny i zapisz dwa odrzucone z powodem.
2. Narysuj schemat z linią zaufania.
3. Wypisz pięć awarii i reakcję na każdą.
4. Zaplanuj wdrożenie w czterech krokach z warunkiem przejścia.
5. Zdecyduj, czego system **nie** robi sam, i uzasadnij.

**Gotowe, gdy:**
- żadne pudełko nie jest bez powodu,
- wśród awarii jest „pewna siebie bzdura” i „atak w treści CV”,
- umiesz powiedzieć, dlaczego nie agent, w dwóch zdaniach.

<details><summary>Podpowiedź do punktu 5</summary>

Pomyśl, kogo dotyka błąd i czy ta osoba w ogóle się o nim dowie. Rekrutacja to też obszar ze szczególnymi wymaganiami w AI Act, więc na rozmowie warto powiedzieć, że pytasz o to prawnika.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Zaczynam od najprostszego rozwiązania, które spełnia wymagania. Tu kroki są znane z góry, więc wybieram workflow, a nie agenta: jest tańszy, przewidywalny i łatwiej go przetestować. Agent wróci do rozmowy, gdy kolejnego kroku nie da się ustalić wcześniej”.

</div>

<details><summary>Dlaczego nie fine-tuning?</summary>

Nie rozwiązuje problemu świeżej wiedzy, wymaga dobrych danych i trzeba go powtarzać przy zmianie modelu. Wraca do gry, gdy prompt z przykładami nie utrzymuje stylu lub formatu, a mam dużo sprawdzonych przypadków.
</details>

<details><summary>Skąd wiesz, że nowa wersja nie pogorszyła starej?</summary>

Ten sam zbiór testowy przed i po, z osobnym progiem dla groźnych błędów. Potem część ruchu na nowej wersji i porównanie. Powrót jednym przełącznikiem.
</details>

<details><summary>Czy człowiek w pętli się skaluje?</summary>

Nie w każdej sprawie. Dlatego człowiek dostaje wątpliwe przypadki i losową próbkę pozostałych, a próg ustawiam z pomiaru.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Kod → prompt → RAG → narzędzia → agent.** Najniższy, który wystarcza.
- Gdy się da, **w tle**.
- **Model proponuje, kod decyduje.**
- Najgroźniejsza jest **pewna siebie bzdura**.
- **Zbiór → cień → podpowiedź → samodzielnie.**
- Pomiar: **składnik, całość, biznes**.
</details>

## 🎬 Film i źródła

<div data-yt="Gvqu0YXxlto" data-title="AI Engineer System Design Interview: Design a RAG System" data-author="DataInterview" data-min="11" data-watch="Od 1:00. Zatrzymaj na 2:06 i najpierw powiedz na głos, co wybierasz: RAG, fine-tuning czy długi kontekst. Na koniec dwa dopytania: 9:04 uprawnienia i 9:48 ewaluacja. Opis filmu reklamuje płatny kurs, nie jest potrzebny."></div>

- [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
- [OWASP Top 10 dla LLM, wydanie 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/)

**Dalej:** „Przypadek: obsługa klienta”.
