---
titlu: Itemi de evaluare la informatică: tipuri, reguli de proiectare și exemple în Python
titlu_seo: Itemi de evaluare la informatică, cu exemple
slug: itemi-de-evaluare-la-informatica
ordine: 3
gratuit: da
capitol: E.3 Evaluarea randamentului școlar
descriere: Itemi obiectivi, semiobiectivi și subiectivi explicați pe exemple de Python: cum îi construiești, ce măsoară, cum îi punctezi și ce erori de notare eviți.
module: IX/eficienta-unui-algoritm-notiuni-de-baza
---

La metodică, programa cere să cunoști itemii: definiția, clasificarea, regulile de proiectare, modul de notare și limitele fiecărui tip. Teoria se găsește în orice manual de pedagogie. La proba scrisă însă contează să construiești un item corect pe un conținut de informatică și să îl justifici. Lecția trece prin fiecare tip de item cu exemple scrise în Python. Le poți folosi ca model sau le poți adapta pentru clasă.

## Clasificarea pe scurt

Itemii se împart după gradul de obiectivitate al corectării:

- **obiectivi**: răspunsul e unic și se corectează fără interpretare (alegere duală, tip pereche, alegere multiplă);
- **semiobiectivi**: elevul construiește un răspuns scurt, dar cerința îl limitează (răspuns scurt sau completare, întrebări structurate);
- **subiectivi** (cu răspuns deschis): elevul elaborează o soluție, iar corectarea are nevoie de o schemă de notare (rezolvare de probleme, eseu).

La informatică, itemii obiectivi verifică bine înțelegerea limbajului și a urmăririi codului. Itemii subiectivi verifică ce contează cel mai mult: capacitatea de a scrie singur un algoritm.

## Itemi cu alegere duală

Elevul alege una din două variante: adevărat/fals, da/nu, corect/greșit.

**Exemplu.** Stabilește dacă afirmația este adevărată sau falsă: „După executarea secvenței de mai jos, lista `a` are trei elemente.”

```python
a = [1, 2]
b = a
b.append(3)
print(len(a))
```

Răspuns: adevărat, pentru că `a` și `b` sunt aceeași listă.

:::atentie
## Reguli de proiectare
- O singură idee într-un enunț. „Lista are trei elemente și primul este 1” amestecă două verificări.
- Evită negațiile și mai ales dubla negație.
- Formulează enunțul fără termeni ca „întotdeauna” sau „niciodată”, care trădează de obicei răspunsul „fals”.
- Probabilitatea de a ghici este de 50%: folosește mai mulți itemi de acest tip sau cere și justificarea răspunsului.
:::

## Itemi de tip pereche

Elevul asociază elementele din două coloane: premise și răspunsuri.

**Exemplu.** Asociază fiecare expresie din coloana A cu valoarea ei din coloana B.

- A: `7 // 2`, `-7 // 2`, `7 % -2`, `2 ** 3 ** 2`
- B: `512`, `-4`, `3`, `-1`, `64`

```python
print(7 // 2, -7 // 2, 7 % -2, 2 ** 3 ** 2)
```

Coloana B are mai multe variante decât coloana A (aici `64` este în plus, pentru cine evaluează `**` de la stânga la dreapta). Altfel, ultima asociere se face prin eliminare, fără să știi răspunsul.

:::tip
## Reguli de proiectare
- Elementele din fiecare coloană să fie omogene (toate expresii, toate valori), ca să nu se poată elimina variante după formă.
- Mai multe răspunsuri decât premise sau răspunsuri folosite de mai multe ori.
- Instrucțiunea precizează clar regula de asociere și dacă un răspuns se poate folosi de mai multe ori.
:::

## Itemi cu alegere multiplă

Un enunț (premisa) și mai multe variante, dintre care una este corectă (cheia), iar celelalte sunt distractori.

**Exemplu.** Ce afișează secvența următoare?

```python
v = [2, 2, 3, 4, 4]
for x in v:
    if x % 2 == 0:
        v.remove(x)
print(v)
```

a) `[3]`   b) `[2, 3, 4]`   c) `[3, 4]`   d) programul se oprește cu o eroare

Răspuns corect: b). Distractorii nu sunt aleși la întâmplare. a) este răspunsul elevului care presupune că bucla vede fiecare element. c) e răspunsul celui care observă o singură săritură. d) e răspunsul celui care știe că în alte limbaje modificarea colecției parcurse produce o eroare.

:::atentie
## Reguli de proiectare
- Fiecare distractor corespunde unei greșeli reale de raționament. Un distractor pe care nu-l alege nimeni nu măsoară nimic.
- Variantele au lungimi și forme asemănătoare. Varianta corectă nu trebuie să fie cea mai lungă sau cea mai precisă.
- Poziția cheii variază de la un item la altul.
- Evită variantele „toate răspunsurile de mai sus” și „niciun răspuns”: elevul poate răspunde corect doar recunoscând două variante.
:::

## Itemi cu răspuns scurt și de completare

Elevul scrie un cuvânt, un număr, o expresie sau completează o secvență lacunară.

**Exemplu.** Completează spațiul punctat astfel încât funcția să întoarcă suma cifrelor numărului natural `n`.

```python
def suma_cifre(n):
    s = 0
    while n > 0:
        s += n % 10
        n = n // 10
    return s

print(suma_cifre(4725))
```

În enunț, linia `n = n // 10` este înlocuită cu `n = ..........`. Răspunsul așteptat este unic: `n // 10`. Elevul care scrie `n / 10` obține, pentru 4725, valoarea `20.0` în loc de `18`: împărțirea reală lasă zecimale care se adună la sumă. E o greșeală pe care merită să o surprinzi.

:::tip
## Reguli de proiectare
- Spațiul de completat corespunde unei idei esențiale, nu unui detaliu de sintaxă.
- Dacă sunt mai multe răspunsuri corecte (de exemplu `n // 10` și `int(n / 10)` pentru numere naturale mici), scrie-le pe toate în barem.
- Nu lăsa mai multe spații goale în aceeași linie: elevul nu mai înțelege ce se cere.
:::

## Întrebări structurate

O sarcină complexă e împărțită în sub-întrebări legate între ele, de dificultate crescătoare, care pot primi punctaj separat.

**Exemplu.** Se dă funcția:

```python
def f(n):
    if n < 10:
        return n
    return f(n // 10) + n % 10

print(f(5), f(123), f(9071))
```

1. Ce valoare întoarce `f(123)`?
2. Câte apeluri ale funcției se fac pentru `f(9071)`, inclusiv cel inițial?
3. Ce calculează funcția pentru un număr natural oarecare?
4. Scrie o variantă nerecursivă a funcției.

Răspunsuri: `6`; patru apeluri (`9071`, `907`, `90`, `9`); suma cifrelor lui `n`; varianta nerecursivă este cea din exemplul cu suma cifrelor de mai sus. Sub-întrebările merg de la urmărirea codului la înțelegere și apoi la producere. Un elev care nu ajunge la a patra sub-întrebare primește totuși punctaj pentru primele trei.

## Itemi de tip rezolvare de probleme

Elevul primește o problemă și scrie programul complet. Acesta este itemul central la informatică, dar și cel mai greu de notat corect.

**Exemplu.** Scrie o funcție `numara_pare(v)` care primește o listă de numere întregi și întoarce câte dintre ele sunt pare. Apoi apelează funcția pentru lista `[3, 8, -2, 7, 0]` și afișează rezultatul.

```python
def numara_pare(v):
    cate = 0
    for x in v:
        if x % 2 == 0:
            cate += 1
    return cate

print(numara_pare([3, 8, -2, 7, 0]))
```

Un barem posibil, pe pași, din 10 puncte:

- definirea corectă a funcției, cu parametru: 1 punct;
- parcurgerea tuturor elementelor listei: 2 puncte;
- testul de paritate corect, inclusiv pentru numere negative și 0: 2 puncte;
- numărarea (inițializare și incrementare): 2 puncte;
- întoarcerea rezultatului cu `return`, nu afișarea lui în funcție: 1 punct;
- apelul și afișarea rezultatului: 1 punct;
- corectitudinea globală a programului: 1 punct.

Baremul acordă puncte pentru fiecare idee, nu doar pentru programul care rulează perfect. Precizează și soluțiile echivalente acceptate, de exemplu `sum(1 for x in v if x % 2 == 0)` sau `len([x for x in v if x % 2 == 0])`.

## Itemi de tip eseu

La informatică, eseul apare mai ales la teme teoretice sau de metodică: compararea a doi algoritmi, justificarea alegerii unei structuri de date. Un eseu structurat precizează ce trebuie să conțină răspunsul. **Exemplu:** „Compară căutarea secvențială și căutarea binară după condițiile de aplicare, numărul de comparații în cazul cel mai defavorabil și un exemplu de situație în care o alegi pe fiecare.” Baremul punctează fiecare element cerut.

## Avantaje și limite pe scurt

- **Obiectivi:** se corectează rapid și identic de orice evaluator și acoperă multe conținuturi într-un timp scurt. Limitele: permit ghicirea și nu arată dacă elevul poate scrie singur un program.
- **Semiobiectivi:** reduc ghicirea, iar întrebările structurate permit punctaj parțial. Limita: elevul construiește doar fragmente, nu o soluție completă.
- **Subiectivi:** măsoară capacitățile complexe: analiza problemei, proiectarea și implementarea algoritmului. Limitele: corectarea durează mai mult și depinde de evaluator dacă baremul nu e detaliat.

## Erori de notare și cum le reduci

Programa cere și cunoașterea factorilor care distorsionează notarea. Cele mai citate:

- **efectul halo**: impresia generală despre elev influențează nota la o lucrare anume;
- **efectul de contrast**: o lucrare pare mai bună sau mai slabă decât este, după lucrarea corectată înainte;
- **efectul de ordine**: aceeași calitate primește note diferite după momentul corectării (la început, la final, după oboseală);
- **efectul Pygmalion** (al așteptărilor): rezultatele confirmă ce aștepta profesorul de la elev;
- **ecuația personală**: unii evaluatori sunt constant mai severi sau mai indulgenți;
- **eroarea tendinței centrale**: evitarea notelor extreme, chiar când lucrarea le merită.

Remediile: barem detaliat stabilit înainte de corectare, corectarea pe itemi (toate lucrările la itemul 1, apoi la itemul 2), lucrări anonime, a doua corectare pentru lucrările-limită.

:::exemplu
## Exercițiu pentru tine
Transformă itemul cu alegere multiplă despre `v.remove(x)` într-o întrebare structurată cu trei sub-întrebări de dificultate crescătoare, apoi scrie baremul. Verifică răspunsurile rulând codul cu alte liste, de exemplu `[1, 2, 4, 6]` sau `[2, 4, 6, 8]`.
:::
