---
titlu: Proiectul de lecție la informatică: structura și un model complet, „Căutarea binară”
titlu_seo: Proiect de lecție la informatică, model
slug: proiectul-de-lectie-la-informatica
ordine: 9
gratuit: nu
capitol: E.1 Proiectarea activității didactice · E.2 Strategii didactice
descriere: Ce conține un proiect de lecție, cum formulezi obiective operaționale măsurabile, cum alegi strategia și un model complet pentru clasa a X-a, cu activitățile și codul folosit la oră.
module: X/cautarea-binara
---

La metodică se poate cere un proiect de lecție, un fragment din el (obiectivele, o secvență de dirijare a învățării, evaluarea) sau justificarea unei strategii. Formatul diferă de la o școală la alta și de la un inspectorat la altul. Elementele de mai jos apar însă în majoritatea modelelor. Lecția explică fiecare element și îl aplică pe un exemplu complet, pe care îl poți adapta.

## Elementele unui proiect de lecție

1. **Date de identificare:** unitatea de învățământ, clasa, disciplina, profesorul, data.
2. **Unitatea de învățare și tema lecției.**
3. **Tipul lecției:** de dobândire de noi cunoștințe, de formare de priceperi și deprinderi, de consolidare, de evaluare sau mixtă.
4. **Competențele specifice** vizate, preluate cu codul lor din programa școlară a clasei. Nu le inventa și nu le reformula: se copiază din programă.
5. **Obiectivele operaționale:** ce va putea face elevul la sfârșitul orei, formulat măsurabil.
6. **Strategia didactică:** metode și procedee, mijloace de învățământ, forme de organizare (frontal, individual, pe grupe).
7. **Resurse:** timp, materiale (calculatoare, fișe, mediu de programare), bibliografie.
8. **Desfășurarea lecției, pe etape:** pentru fiecare etapă, durata, activitatea profesorului, activitatea elevilor, metodele și evaluarea.

## Obiective operaționale măsurabile

Un obiectiv operațional descrie un **comportament observabil** al elevului, în anumite **condiții**, cu un **criteriu de reușită**. Verbele „să înțeleagă”, „să cunoască” și „să știe” nu sunt observabile și se înlocuiesc cu verbe de acțiune.

- Neoperațional: „să înțeleagă căutarea binară”.
- Operațional: „să determine, pe o listă sortată dată, pozițiile verificate de căutarea binară pentru o valoare căutată, fără greșeală, pentru cel puțin două din trei valori”.

Fiecare obiectiv operațional trebuie să aibă în desfășurarea lecției **o activitate care îl formează și o probă care îl verifică**. Un obiectiv fără probă de evaluare nu poate fi considerat atins.

## Model: „Căutarea binară”, clasa a X-a

**Date generale.** Clasa a X-a, Informatică, laborator cu calculatoare. Unitatea de învățare: algoritmi pentru liste sortate. Tipul lecției: de dobândire de noi cunoștințe. Durata: 50 de minute.

**Competențe specifice.** Competențele din programa clasei a X-a care privesc prelucrarea listelor sortate și analiza eficienței algoritmilor. În proiect se trec cu codul și formularea exactă din programă.

**Obiective operaționale.** La sfârșitul lecției, elevii vor fi capabili:

- O1: să explice, pe un exemplu, de ce căutarea binară se poate aplica doar pe o listă sortată;
- O2: să determine succesiunea pozițiilor verificate de căutarea binară pentru o valoare dată, pe o listă de cel mult 15 elemente;
- O3: să implementeze în Python o funcție de căutare binară care întoarce poziția valorii sau −1, verificată pe cel puțin trei teste date;
- O4: să compare numărul de comparații făcute de căutarea secvențială și de cea binară pentru liste de dimensiuni diferite.

**Strategia didactică.** Metode: problematizarea, conversația euristică, demonstrația, exercițiul, învățarea prin descoperire. Mijloace: videoproiector, calculatoare cu mediu Python, fișă de lucru. Forme de organizare: frontal, individual, în perechi.

## Desfășurarea lecției

**1. Moment organizatoric (1 min).** Prezența, pregătirea calculatoarelor.

**2. Captarea atenției (4 min).** Jocul „ghicește numărul”: profesorul alege un număr între 1 și 100, iar elevii pun întrebări de tipul „este mai mare decât…?”. Se notează pe tablă câte întrebări au fost necesare. Întrebarea-problemă: care e cea mai bună strategie și de câte întrebări e nevoie, cel mult?

**3. Reactualizarea cunoștințelor (5 min).** Conversație: căutarea secvențială, numărul de comparații în cazul cel mai defavorabil, ce înseamnă o listă sortată. Evaluare orală.

**4. Anunțarea temei și a obiectivelor (2 min).** Obiectivele se formulează pe înțelesul elevilor: „la final veți putea găsi o valoare într-o listă de un milion de elemente în cel mult 20 de pași”.

**5. Dirijarea învățării (18 min).**

- Pe tablă: lista sortată `[3, 8, 12, 17, 21, 25, 30, 34, 40, 46, 51]`, valoarea căutată 34. Elevii propun la fiecare pas mijlocul intervalului și jumătatea eliminată. Se scrie succesiunea capetelor intervalului (O2).
- Contraexemplu: aceeași procedură pe o listă nesortată ratează valoarea. Elevii explică de ce (O1).
- Elevii scriu funcția în perechi. Profesorul afișează apoi o rezolvare și discută condiția de oprire `st <= dr`.

```python
def cautare_binara(v, x):
    st, dr = 0, len(v) - 1
    pasi = 0
    while st <= dr:
        pasi += 1
        m = (st + dr) // 2
        if v[m] == x:
            return m, pasi
        if v[m] < x:
            st = m + 1
        else:
            dr = m - 1
    return -1, pasi

v = [3, 8, 12, 17, 21, 25, 30, 34, 40, 46, 51]
print(cautare_binara(v, 34))
print(cautare_binara(v, 3))
print(cautare_binara(v, 35))
```

**6. Obținerea performanței (10 min).** Lucru individual, la calculator: elevii compară numărul de comparații pentru dimensiuni tot mai mari (O4).

```python
def comparatii_secvential(v, x):
    for i, y in enumerate(v):
        if y == x:
            return i + 1
    return len(v)

def comparatii_binar(v, x):
    st, dr, pasi = 0, len(v) - 1, 0
    while st <= dr:
        pasi += 1
        m = (st + dr) // 2
        if v[m] == x:
            return pasi
        st, dr = (m + 1, dr) if v[m] < x else (st, m - 1)
    return pasi

for n in [10, 1000, 1_000_000]:
    v = list(range(n))
    print(n, comparatii_secvential(v, n - 1), comparatii_binar(v, n - 1))
```

Concluzia o formulează elevii: la căutarea binară, numărul de pași crește cu unu când lista se dublează (aproximativ log₂ n).

**7. Asigurarea feedback-ului (3 min).** Elevii testează funcția pe valorile din fișă, inclusiv pe cele care lipsesc din listă și pe prima și ultima poziție. Erorile tipice se discută frontal: `st < dr` în loc de `st <= dr`, `st = m` în loc de `st = m + 1`.

**8. Evaluarea (5 min).** Trei itemi scurți: un item cu alegere multiplă despre condiția de aplicare (O1), o urmărire a pozițiilor verificate (O2) și o întrebare cu răspuns scurt despre numărul maxim de pași pentru 1000 de elemente (O4). O3 a fost verificat la etapa 6, prin rularea testelor.

**9. Tema și asigurarea transferului (2 min).** Căutarea primei apariții a unei valori într-o listă sortată cu elemente repetate. Problema arată că algoritmul trebuie adaptat, nu doar copiat.

:::atentie
## Greșeli frecvente într-un proiect
- Obiective nemăsurabile („să înțeleagă”, „să cunoască”).
- Obiective fără o etapă care să le verifice.
- Timpi care nu se adună la durata orei sau o dirijare a învățării prea scurtă pentru tipul lecției.
- Metode enumerate în antet, dar nefolosite în desfășurare.
- Competențe specifice inventate sau reformulate, în loc să fie preluate din programa școlară.
:::

:::tip
## Cum justifici strategia
Problematizarea („ghicește numărul”) creează nevoia unui algoritm mai bun înainte ca el să fie prezentat. Învățarea prin descoperire îi lasă pe elevi să formuleze singuri regula înjumătățirii. Exercițiul individual de la etapa 6 transformă afirmația „e mai rapid” într-o observație măsurată de fiecare elev. La o întrebare de metodică, leagă fiecare metodă de obiectivul pe care îl servește.
:::

:::exemplu
## Verifică-te
1. Reformulează operațional obiectivul „să cunoască metodele clasei list”.
2. Ce succesiune de poziții verifică funcția de mai sus când caută 3 în lista din exemplu?
3. Câte comparații face căutarea binară, cel mult, pe o listă cu 1000 de elemente?

Răspunsuri: 1) De exemplu: „să aplice metodele append, insert și remove pentru a obține, dintr-o listă dată, o listă cerută, în cel mult trei operații”. 2) Pozițiile 5, 2, 0. 3) 10, pentru că 2¹⁰ = 1024 ≥ 1000.
:::
