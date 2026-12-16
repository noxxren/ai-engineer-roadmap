---
id: sd-case
created: 2026-12-16
minutes: 50
---
## Po co?

Asystent obsługi klienta to zadanie, w którym jest wszystko: wiedza z dokumentów, prywatne dane, akcje, koszt i wściekły klient po drugiej stronie.

**Czytaj aktywnie:** przy każdym kroku zatrzymaj się i najpierw powiedz własną odpowiedź.

**Cel lekcji:** powtarzasz całe rozwiązanie na głos w 15 minut, rysując schemat z pamięci.

## Zadanie

> „Sklep internetowy dostaje dużo powtarzalnych pytań. Zaprojektuj asystenta, który odciąży dział obsługi.”

Masz jedną minutę. O co zapytasz?

<details><summary>Odpowiedzi rozmówcy, które przyjmujemy</summary>

- 2000 rozmów dziennie, klienci po polsku.
- Najczęściej: status paczki, zwroty, pytania o zasady.
- Zasady to 120 stron, zmieniają się raz w miesiącu.
- API zamówień już istnieje.
- Zwrot pieniędzy robi dziś człowiek.
- Najgorszy błąd: obcy klient widzi cudze zamówienie. Drugi: obietnica, której sklep nie dotrzyma.
</details>

## Krok 1: zakres

„Buduję czat dla zalogowanych klientów. Pierwsza wersja odpowiada na pytania o zasady i podaje status zamówienia. Nie zwraca pieniędzy, najwyżej przygotowuje wniosek. Sukces to sprawy rozwiązane bez człowieka, a najgorsza pomyłka to pokazanie cudzych danych.”

Wszystko inne trafia na listę „później”.

## Krok 2: liczby

Z lekcji „Szacunki: ruch, koszt, czas”: 10 tys. odpowiedzi dziennie, w szczycie mniej niż jedna na sekundę, miesięcznie ok. 200 USD na małym modelu lub ok. 6 tys. na dużym.

**Czyli:** skala nie jest trudna. Trudne są poprawność i dostęp do danych. Temu oddaję czas.

## Krok 3: trzy rodzaje spraw

```flow Każda potrzebuje czegoś innego
in Wiedza | „Ile mam na zwrot?”: RAG
, pl Dane klienta | „Gdzie paczka?”: narzędzie do odczytu
, wait Akcja | „Chcę zwrot”: szkic wniosku i zgoda
```

To najważniejszy moment tego zadania. Kto wrzuci wszystko do RAG, będzie szukać paczki w dokumentach.

> 📓 Zapisz: **wiedza, dane, akcje**. Ten podział przyda się w większości zadań z asystentem.

## Krok 3: cała droga

```flow Pierwsza wersja
in Klient | zalogowany, pytanie
pl Backend | sesja, limit rozmów
in Model | wybiera narzędzie lub odpowiada
pl Narzędzia | zasady, zamówienia

ok Kontrola | źródło, cudze dane, obietnice
glr Odpowiedź | strumień, linki do zasad
wait Konsultant | dostaje całą rozmowę
```

Obok: dziennik rozmów, zbiór testowy i przełącznik, który wyłącza asystenta.

**Agent czy workflow?** Pętla z narzędziami, ale krótka: najwyżej cztery kroki i trzy narzędzia. Klient potrafi spytać o dwie rzeczy naraz, więc sztywna ścieżka by nie wystarczyła. Drugi agent nic by nie wniósł.

## Krok 4: zagłębienie w dostęp

Rozmówca pyta: „Jak dopilnujesz, żeby nikt nie zobaczył cudzego zamówienia?”. Zła odpowiedź: „Napiszę w prompcie, żeby nie pokazywał”.

```python Model nie wybiera, kim jest klient
ORDERS = {501: {"user": "ania", "status": "w drodze"},
          502: {"user": "marek", "status": "dostarczone"}}

def get_order(order_id: int, *, user: str) -> dict:
    order = ORDERS.get(order_id)
    if order is None or order["user"] != user:
        return {"error": "Nie ma takiego zamówienia na tym koncie."}
    return {"order_id": order_id, "status": order["status"]}

def run_tool(args: dict, session_user: str) -> dict:
    return get_order(int(args["order_id"]), user=session_user)   # z sesji

print(run_tool({"order_id": 501}, "ania"))
print(run_tool({"order_id": 502}, "ania"))
print(run_tool({"order_id": 502, "user": "marek"}, "ania"))      # atak
```

<details><summary>Wynik</summary>

```text
{'order_id': 501, 'status': 'w drodze'}
{'error': 'Nie ma takiego zamówienia na tym koncie.'}
{'error': 'Nie ma takiego zamówienia na tym koncie.'}
```

Trzecie wywołanie próbuje podać innego użytkownika, ale kod bierze go z sesji. Komunikat jest taki sam dla cudzego i nieistniejącego zamówienia, więc nie zdradza, że ono istnieje.
</details>

## Krok 4: kiedy oddać człowiekowi

```quiz Asystent czy konsultant?
{"options": ["Asystent", "Konsultant"], "questions": [
["„Ile dni mam na zwrot?”", 0, "Jest w zasadach. Odpowiedź z linkiem."],
["„Chcę rozmawiać z człowiekiem.”", 1, "Od razu, bez przekonywania."],
["„Trzeci raz piszę w tej samej sprawie!”", 1, "Powtórka i złość. Kolejna automatyczna odpowiedź pogorszy sprawę."],
["„Gdzie jest zamówienie 501?”", 0, "Odczyt danych tego klienta."],
["W zasadach nie ma odpowiedzi na pytanie.", 1, "„Nie wiem” i przekazanie są lepsze niż domysł."]
]}
```

Konsultant dostaje streszczenie, całą rozmowę i to, co asystent już sprawdził. Klient nie opowiada sprawy od nowa.

## Krok 5: awarie

| Co | Reakcja |
|---|---|
| Model nie działa | Formularz kontaktowy zamiast czatu |
| API zamówień nie działa | „Nie mogę teraz sprawdzić”, bez zgadywania |
| Zasady zmieniły się wczoraj | Data wersji przy fragmencie, odświeżanie po publikacji |
| Obietnica spoza zasad | Kwoty i terminy tylko ze źródła, kontrola próbki |
| Polecenie ukryte w treści | Narzędzia tylko do odczytu, tożsamość z sesji |

## Krok 5: pomiar

| Miara | Pułapka |
|---|---|
| Sprawy rozwiązane bez człowieka | Klient mógł po prostu zrezygnować |
| Powrót z tą samą sprawą w 7 dni | Pokazuje pozorne sukcesy |
| Poprawność na zbiorze testowym | Zbiór trzeba dokładać z prawdziwych rozmów |
| Ujawnienie cudzych danych | Próg: **zero** w testach ataków |

**Pierwsza miara bez drugiej kłamie.** Powiedzenie tego na głos robi dobre wrażenie, bo to błąd, który łatwo przeoczyć.

## Krok 6: wdrożenie i podsumowanie

```flow Od bezpiecznego do samodzielnego
pl Podpowiedź | konsultant widzi szkic
wait Pytania o zasady | 5% klientów
ok Status zamówień | stopniowo wszyscy
pl Później | wniosek o zwrot za zgodą
```

„Wybieram jednego asystenta z RAG i dwoma narzędziami do odczytu. Płacę tym, że akcje zostają u ludzi. Zacznę od podpowiedzi dla konsultantów, bo tam błąd wyłapie człowiek, a ja zbiorę przykłady do testów.”

## Teraz rozmówca zmienia zasady

```picker Wybierz dopytanie i najpierw odpowiedz na głos
[["Budżet ÷ 10", "<div class='cell wait'><b>Najpierw taniej, potem mniej</b></div><p class='note'>Gotowe odpowiedzi na najczęstsze pytania bez modelu, cache, krótszy kontekst, mniejszy model po pomiarze.</p>"],
["Ma zwracać pieniądze", "<div class='cell bad'><b>Limit, zgoda, idempotencja</b></div><p class='note'>Reguły zwrotu liczy kod. Małe kwoty zgodne z regułą mogą iść same, reszta za zgodą. Klucz chroni przed podwójnym zwrotem.</p>"],
["Głos zamiast tekstu", "<div class='cell wait'><b>Czas staje się najtrudniejszy</b></div><p class='note'>Krótsze odpowiedzi, mniej kroków, obsługa przerywania. Linku nie da się pokazać, można wysłać go SMS-em.</p>"],
["Dziesięć krajów", "<div class='cell pl'><b>Zasady różne w każdym</b></div><p class='note'>Kraj z konta jako filtr wyszukiwania i osobny zbiór testowy dla każdego języka.</p>"]]
```

## 🎭 GearLoot

<div class="gl">

### Co wdrożyć

Asystent pomocy w Projekcie 2: pytania o regulamin z linkiem do punktu oraz „dlaczego moja oferta czeka?” z odczytem **własnej** oferty.

### Te same trzy rodzaje

| Rodzaj | GearLoot |
|---|---|
| Wiedza | Regulamin i zasady ofert |
| Dane | Status i powód odrzucenia własnej oferty |
| Akcja | Ponowne zgłoszenie: tylko po kliknięciu sprzedawcy |

### Dlaczego tak

Zadanie z rozmowy staje się opisem czegoś, co działa. Odrzucam asystenta, który sam poprawia oferty: odpowiada za nie sprzedawca.

</div>

## Ćwiczenie: powtórz bez patrzenia

1. Zamknij lekcję. Narysuj trzy rodzaje spraw i całą drogę.
2. Opowiedz sześć kroków na głos, z nagraniem. Limit: 15 minut.
3. Porównaj z lekcją i dopisz, czego zabrakło.
4. Następnego dnia zrób to samo dla **wypożyczalni sprzętu** zamiast sklepu. Co się zmieni?

**Gotowe, gdy:**
- dostęp do danych tłumaczysz kodem, a nie promptem,
- podajesz dwie miary, z których jedna pilnuje drugiej,
- druga wersja nie jest kopią pierwszej: wskazujesz co najmniej dwie różnice.

## 🎤 Jak o tym opowiedzieć

<div class="say">

**30 sekund:** „Sprawy dzielę na wiedzę, dane klienta i akcje. Wiedzę obsługuje RAG ze źródłem, dane narzędzie, które bierze tożsamość z sesji, a akcje wymagają zgody. Zaczynam od podpowiedzi dla konsultantów, mierzę rozwiązane sprawy razem z powrotami i dopiero wtedy wpuszczam klientów”.

</div>

<details><summary>Dlaczego nie kupić gotowego rozwiązania?</summary>

To uczciwa opcja i warto wymienić ją samemu. Gotowe wygrywa przy typowych pytaniach i małym zespole. Własne ma sens, gdy liczy się głębokie połączenie z systemem, kontrola danych albo nietypowe zasady.
</details>

<details><summary>Klient twierdzi, że asystent obiecał mu zwrot.</summary>

Sprawdzam dziennik: treść, źródło i wersję promptu. Sprawę klienta rozstrzyga firma, a nie model. Rozmowa trafia do zbioru testowego, żeby ten błąd nie wrócił.
</details>

## 📓 Do zeszytu

<details><summary>Ściąga</summary>

- **Wiedza → RAG. Dane → narzędzie. Akcja → zgoda.**
- **Tożsamość z sesji.**
- Ten sam komunikat dla cudzego i nieistniejącego.
- Rozwiązane sprawy **razem z powrotami**.
- Start: **podpowiedź dla konsultanta**.
</details>

## 🎬 Film i źródła

<div data-yt="un1IJdX-ImQ" data-title="Design a Customer Support Agent | Applied AI System Design" data-author="Aniket Wattamwar" data-min="29" data-watch="Obejrzyj dopiero po własnej próbie. Rozdziały: cele od 1:05, zakres od 5:22, zabezpieczenia od 9:41, przebieg od 12:32. Porównaj: co autor ma, a Ty nie, i odwrotnie."></div>

- [Claude: przewodnik po czacie obsługi klienta](https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat)
- [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)

**Dalej:** „Trening: pięć zadań na czas”.
