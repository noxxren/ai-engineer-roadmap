---
id: sd-method
created: 2026-12-16
minutes: 40
---
## Po co?

„Zaprojektuj asystenta dla działu obsługi klienta.” I cisza. Nikt nie powie, od czego zacząć, bo właśnie to jest sprawdzane.

Typowa wpadka: po minucie na tablicy stoi baza wektorowa i trzech agentów. Po czterdziestu nadal nie wiadomo, po co komu ten system i skąd wiadomo, że działa.

**Cel lekcji:** masz stałą kolejność kroków, która działa przy każdym zadaniu.

## Rozgrzewka

Klient pisze: „Potrzebuję sklepu internetowego”. O co zapytasz, zanim otworzysz edytor?

<details><summary>Odpowiedź</summary>

Co sprzedaje, komu, ile zamówień, jakie płatności, co już ma. Przy systemie AI robisz to samo i dokładasz trzy pytania: skąd wiedza, co może zrobić sam i ile kosztuje pomyłka.
</details>

## Sześć kroków

```flow 45 minut: najpierw ustal, potem rysuj
in 1. Pytania | 7 min: kto, po co, co grozi
in 2. Liczby | 5 min: ruch, koszt, czas
pl 3. Prosty projekt | 10 min: cała droga żądania

pl 4. Zagłębienie | 13 min: najtrudniejszy kawałek
bad 5. Awarie i pomiar | 7 min: co się zepsuje, skąd wiem
ok 6. Podsumowanie | 3 min: wybór, cena, co dalej
```

To podział na start, a nie norma. Firmy prowadzą te rozmowy różnie, więc **przed spotkaniem zapytaj rekrutera** o długość i formę.

Rozmówca przerywa? Idź za nim. Pokazuje, co go interesuje.

> 📓 Przepisz sześć kroków z czasem. To jedyna rzecz z tej sekcji, którą trzeba znać na pamięć.

## Krok 1: osiem pytań

| Pytanie | Co zmienia w projekcie |
|---|---|
| Kto używa i co dziś robi ręcznie? | Interfejs i punkt odniesienia |
| Po czym poznamy sukces? | Miary |
| Co poza zakresem? | Wielkość pierwszej wersji |
| Skąd wiedza i jak często się zmienia? | Prompt, RAG albo zapytanie do bazy |
| Tylko odpowiada czy też coś robi? | Narzędzia i zgody |
| Co najgorszego może się stać? | Człowiek w pętli |
| Ile osób i jak szybko? | Kolejka czy odpowiedź od razu |
| Jakie dane wrażliwe? | Dostęp, dziennik, wybór dostawcy |

Zadaj je i **zapisz odpowiedzi w widocznym miejscu**. Jeśli słyszysz „sam zdecyduj”, powiedz założenie na głos: „Przyjmuję dwa tysiące rozmów dziennie. Proszę mnie poprawić”.

## Które pytanie najpierw?

```quiz Pytanie zmienia projekt czy to szczegół?
{"options": ["Zmienia projekt", "Szczegół na później"], "questions": [
["Czy asystent może sam zwrócić pieniądze?", 0, "Od tego zależą uprawnienia, zgody i dziennik."],
["W jakim kolorze będzie okno czatu?", 1, "Nie wpływa na architekturę."],
["Czy odpowiedź może przyjść po godzinie?", 0, "Jeśli tak, wystarczy kolejka i tańsze przetwarzanie w paczkach."],
["Którą bibliotekę do wektorów wybierzemy?", 1, "Jeszcze nie wiadomo, czy wektory są potrzebne."],
["Czy dokumenty mają różne uprawnienia?", 0, "Filtr dostępu musi działać przed wyszukaniem."]
]}
```

## Zakres w trzech zdaniach

Po pytaniach zatrzymaj się i powtórz ustalenia:

> „Buduję **[co]** dla **[kogo]**. Pierwsza wersja robi **[dwie rzeczy]** i nie robi **[jedna rzecz]**. Sukces to **[miara]**, a najgorsza pomyłka to **[błąd]**.”

Pytasz: „Zgadza się?”. Ta chwila chroni przed projektowaniem nie tego, o co chodziło.

## Krok 3: najpierw cała droga

Narysuj najprostszą wersję, która działa **od wejścia do wyjścia**. Dopiero potem ją ulepszaj.

```flow Szkielet pasuje do większości zadań
in Użytkownik | pytanie lub dokument
pl Twój backend | kto pyta, limity
pl Kontekst | dane dobrane przez kod
in Model | odpowiedź w schemacie
ok Kontrola | reguły w kodzie
wait Wynik | odpowiedź albo człowiek
```

Pod spodem zawsze dwa pudełka: **dziennik** (wejście, wersja promptu, wynik, koszt) i **zbiór testowy**. Wielu osobom umykają, a to one odróżniają produkt od pokazu.

## Jak mówić o wyborach

```picker Ta sama decyzja
[["Słabo", "<div class='cell bad'><b>„Użyję pgvector, bo jest dobry.”</b></div><p class='note'>Nie wiadomo, czy znasz inne opcje.</p>"],
["Lepiej", "<div class='cell wait'><b>„Użyję pgvector, bo mamy już PostgreSQL.”</b></div><p class='note'>Jest powód. Brakuje ceny.</p>"],
["Dobrze", "<div class='cell ok'><b>„Użyję pgvector, bo mamy PostgreSQL i 50 tysięcy fragmentów. Płacę tym, że wyszukiwanie obciąża główną bazę. Do tematu wrócę przy znacznie większym ruchu.”</b></div><p class='note'>Wybór, powód, cena i moment, w którym zmienisz zdanie.</p>"]]
```

To ten sam wzór co w ADR, czyli krótkim zapisie decyzji.

## Gdy czegoś nie wiesz

- **Nie zgaduj z pewną miną.** „Nie znam tej bazy z praktyki. Do sprawdzenia: filtrowanie i koszt utrzymania”.
- **Sprowadź do znanego.** „Nie znam tej kolejki, ale potrzebuję trwałości i ponowień”.
- **Zapytaj.** „Czy mogę przyjąć, że API zamówień już istnieje?”.

## 🎭 GearLoot

<div class="gl">

### Moderacja w sześciu krokach

| Krok | GearLoot |
|---|---|
| Pytania | Sprzedawca czeka na publikację. Błędne odrzucenie go zniechęca, groźna oferta szkodzi wszystkim |
| Liczby | Co 3 minuty, do 20 ofert |
| Projekt | Kolejka, model, werdykt, dziennik |
| Zagłębienie | Co, gdy człowiek i AI ocenią naraz: 409 |
| Awarie | Model nie działa: eskalacja |
| Podsumowanie | Brak pomiaru jakości to pierwsza rzecz do dodania |

### Dlaczego od tego zacząć

To działający system, więc na każde dopytanie masz prawdziwą odpowiedź. Na rozmowie powiesz: „Podobny problem rozwiązywałem w moderacji ofert” i przejdziesz do konkretu.

### Czego nie robić

Nie wciskaj GearLoot na siłę. Jedno porównanie pomaga, pięć zasłania zadanie.

</div>

## Ćwiczenie: pięć minut pytań

Zadanie: **„Zaprojektuj narzędzie, które streszcza rozmowy handlowców z klientami.”**

1. Ustaw 5 minut. Napisz osiem pytań, bez patrzenia w tabelę.
2. Sam lub sama odpowiedz na nie rozsądnym założeniem.
3. Zapisz zakres w trzech zdaniach.
4. Narysuj szkielet. Nie dodawaj pudełka, którego nie umiesz uzasadnić odpowiedzią z punktu 2.
5. Nagraj całość na telefon i odsłuchaj.

**Gotowe, gdy:**
- co najmniej pięć pytań zmienia projekt, a nie wygląd,
- na nagraniu słychać założenia, a nie tylko technologie,
- zakres mówi też, czego pierwsza wersja nie robi.

<details><summary>Podpowiedź, gdy utkniesz</summary>

Pomyśl o zgodzie na nagrywanie, o tym, kto przeczyta streszczenie i co z nim zrobi, oraz o tym, co się stanie, gdy model dopisze obietnicę, której nikt nie złożył.
</details>

## 🎤 Jak o tym opowiedzieć

<div class="say">

**Pierwsze 30 sekund zadania:** „Zacznę od kilku pytań o użytkownika, dane i ryzyko. Potem policzę ruch i koszt, narysuję najprostszą wersję i zagłębię się w najtrudniejszą część. Na końcu powiem, co się może zepsuć i jak to zmierzę. Czy taki plan pasuje?”

</div>

<details><summary>Co, jeśli rozmówca od razu pyta o technologię?</summary>

Odpowiedz krótko i wróć: „Wstępnie PostgreSQL z pgvector. Żeby to potwierdzić, potrzebuję wiedzieć, skąd są dane i ile ich jest”.
</details>

<details><summary>Zostało 5 minut, a projekt jest w połowie.</summary>

Powiedz to na głos. Pomiń szczegóły i przejdź do awarii, pomiaru oraz podsumowania. Niedokończony detal szkodzi mniej niż brak pomiaru.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Pytania, liczby, prosty projekt, zagłębienie, awarie i pomiar, podsumowanie.**
- Zakres: **co, dla kogo, czego nie, sukces, najgorszy błąd**.
- Najpierw **cała droga**, potem ulepszenia.
- Wybór = **powód + cena + kiedy zmienię zdanie**.
- Założenie mówię **na głos**.
</details>

## 🎬 Film i źródła

<div data-yt="FkLAEAcQXcc" data-title="How to Answer Any System Design Interview (The Delivery Framework)" data-author="Hello Interview" data-min="14" data-watch="Całość. Kolejność kroków i pilnowanie czasu na zwykłym systemie (Twitter), bez AI. Porównaj z sześcioma krokami z lekcji: tu dochodzą pytania o wiedzę, ryzyko i pomiar. Zwróć uwagę na 11:46, przerywanie przez rozmówcę."></div>

- [Hello Interview: przebieg rozmowy](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery)

Sześć kroków to moje połączenie takich poradników z tematami kursu, a nie oficjalny standard.

**Dalej:** „Szacunki: ruch, koszt, czas”.
