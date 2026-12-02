---
titlu: Arbori binari, arbori de căutare și heap: reprezentări, parcurgeri, reconstituire
titlu_seo: Arbori binari și heap în Python
slug: arbori-si-heap
ordine: 10
gratuit: nu
capitol: C.1 Modelul ierarhic · C.3 Algoritmi pe arbori
descriere: Vector de tați, arbore binar cu obiecte, arbore complet în listă, cele trei parcurgeri, reconstituirea din preordine și inordine, arbore binar de căutare și ansamblu (heap) scris de mână.
module: XI/modelul-conceptual-arbore-concepte-de-baza, XI/arbori-binari-si-arbori-binari-de-cautare, XI/heap-ansamblu, XI/parcurgerea-arborilor-preordine-inordine-postordine
---

Arborii apar la proba scrisă în două forme: întrebări de teorie despre reprezentări și proprietăți (înălțime, frunze, nivele) și exerciții de urmărire („scrieți parcurgerea în inordine”, „reconstituiți arborele”). Exercițiile de urmărire au răspuns unic, deci nu iartă greșelile. Lecția ia pe rând reprezentările, parcurgerile, reconstituirea, arborii de căutare și heap-ul.

## Reprezentări

Același arbore cu rădăcină se poate memora în mai multe feluri:

- **vector de tați:** `tata[i]` este părintele nodului `i`, iar rădăcina are 0. E compact și ușor de citit din fișier;
- **liste de fii:** pentru fiecare nod, lista fiilor. E potrivit pentru parcurgeri de sus în jos;
- **obiecte legate:** fiecare nod are referințe către fiul stâng și cel drept (pentru arbori binari);
- **listă cu indici:** pentru un arbore binar complet, fiii nodului de la poziția `i` sunt la `2i + 1` și `2i + 2` (indexare de la 0). E reprezentarea folosită de heap.

```python
tata = [None, 0, 1, 1, 2, 2, 3, 6]   # nodurile 1..7; tata[1] = 0: 1 e rădăcina
n = len(tata) - 1
fii = {i: [] for i in range(1, n + 1)}
for nod in range(1, n + 1):
    if tata[nod]:
        fii[tata[nod]].append(nod)

frunze = [i for i in range(1, n + 1) if not fii[i]]

def adancime(nod):
    d = 0
    while tata[nod]:
        nod = tata[nod]
        d += 1
    return d

print("fii:", fii)
print("frunze:", frunze)
print("înălțime:", max(adancime(i) for i in range(1, n + 1)))
```

Înălțimea se măsoară aici în muchii: rădăcina are adâncimea 0. Unele manuale numără nivelurile începând de la 1. La un subiect, verifică ce convenție folosește enunțul.

## Arbore binar cu obiecte și cele trei parcurgeri

Diferența dintre parcurgeri este momentul în care se vizitează rădăcina: **înainte** de subarbori (preordine), **între** ei (inordine) sau **după** ei (postordine).

```python
class Nod:
    def __init__(self, info, st=None, dr=None):
        self.info, self.st, self.dr = info, st, dr

#          A
#        /   \
#       B     C
#      / \     \
#     D   E     F
#        /
#       G
r = Nod("A", Nod("B", Nod("D"), Nod("E", Nod("G"))), Nod("C", None, Nod("F")))

def preordine(n):
    return [n.info] + preordine(n.st) + preordine(n.dr) if n else []

def inordine(n):
    return inordine(n.st) + [n.info] + inordine(n.dr) if n else []

def postordine(n):
    return postordine(n.st) + postordine(n.dr) + [n.info] if n else []

def inaltime(n):
    return -1 if n is None else 1 + max(inaltime(n.st), inaltime(n.dr))

print("".join(preordine(r)), "".join(inordine(r)), "".join(postordine(r)))
print("înălțime:", inaltime(r))
```

:::tip
## Truc pentru tablă
Trasează un contur în jurul arborelui, pornind din stânga rădăcinii. Preordinea scrie nodul când treci prima dată pe lângă el (prin stânga), inordinea când treci pe sub el, iar postordinea când treci ultima dată (prin dreapta). Elevii obțin toate cele trei parcurgeri dintr-un singur desen.
:::

## Reconstituirea din preordine și inordine

O cerință clasică: se dau parcurgerile în preordine și inordine (cu valori distincte), iar arborele trebuie reconstituit. Primul element din preordine este rădăcina. Poziția lui în inordine separă subarborele stâng de cel drept.

```python
def reconstituie(pre, ino):
    if not pre:
        return None
    radacina = pre[0]
    k = ino.index(radacina)
    return Nod(radacina,
               reconstituie(pre[1:k + 1], ino[:k]),
               reconstituie(pre[k + 1:], ino[k + 1:]))

class Nod:
    def __init__(self, info, st=None, dr=None):
        self.info, self.st, self.dr = info, st, dr

def postordine(n):
    return postordine(n.st) + postordine(n.dr) + [n.info] if n else []

arbore = reconstituie(list("ABDEGCF"), list("DBGEACF"))
print("".join(postordine(arbore)))
```

Preordinea singură nu determină arborele: arborii cu rădăcina A și un singur fiu B au aceeași preordine (AB) dacă B e fiu stâng sau drept. Cu inordinea alături, reconstituirea e unică. La fel funcționează și perechea postordine + inordine. Perechea preordine + postordine nu ajunge.

## Arbore binar de căutare

Într-un arbore binar de căutare, fiecare nod are în subarborele stâng doar valori mai mici, iar în cel drept doar valori mai mari. Parcurgerea în inordine dă valorile sortate. Căutarea și inserarea coboară pe un singur drum, deci costă cât înălțimea: O(log n) pentru un arbore echilibrat și O(n) în cazul cel mai rău.

```python
class Nod:
    def __init__(self, info):
        self.info, self.st, self.dr = info, None, None

def insereaza(r, x):
    if r is None:
        return Nod(x)
    if x < r.info:
        r.st = insereaza(r.st, x)
    elif x > r.info:
        r.dr = insereaza(r.dr, x)
    return r

def cauta(r, x):
    pasi = 0
    while r is not None:
        pasi += 1
        if x == r.info:
            return True, pasi
        r = r.st if x < r.info else r.dr
    return False, pasi

def inordine(r):
    return inordine(r.st) + [r.info] + inordine(r.dr) if r else []

def inaltime(r):
    return -1 if r is None else 1 + max(inaltime(r.st), inaltime(r.dr))

r = None
for x in [50, 30, 70, 20, 40, 60, 80, 35]:
    r = insereaza(r, x)
print(inordine(r), "înălțime", inaltime(r))
print(cauta(r, 35), cauta(r, 65))

degenerat = None
for x in [10, 20, 30, 40, 50]:
    degenerat = insereaza(degenerat, x)
print("valori inserate deja sortate -> înălțime", inaltime(degenerat))
```

Ultimul exemplu arată cazul cel mai rău. Valorile inserate deja sortate produc un „arbore” care e de fapt o listă.

## Ansamblul (heap)

Un ansamblu de minim (min-heap) este un arbore binar complet, memorat într-o listă, în care fiecare nod este mai mic sau egal decât fiii lui. Minimul se află la poziția 0. Inserarea urcă elementul nou spre rădăcină, iar extragerea minimului coboară ultimul element pus în locul rădăcinii. Ambele operații costă O(log n).

```python
def urca(h, i):
    while i > 0 and h[(i - 1) // 2] > h[i]:
        p = (i - 1) // 2
        h[p], h[i] = h[i], h[p]
        i = p

def coboara(h, i):
    n = len(h)
    while True:
        mic = i
        for f in (2 * i + 1, 2 * i + 2):
            if f < n and h[f] < h[mic]:
                mic = f
        if mic == i:
            return
        h[i], h[mic] = h[mic], h[i]
        i = mic

def adauga(h, x):
    h.append(x)
    urca(h, len(h) - 1)

def extrage_min(h):
    h[0], h[-1] = h[-1], h[0]
    minim = h.pop()
    if h:
        coboara(h, 0)
    return minim

h = []
for x in [9, 4, 7, 1, 8, 2]:
    adauga(h, x)
print("heap:", h)
print("sortare:", [extrage_min(h) for _ in range(6)])

import heapq
v = [9, 4, 7, 1, 8, 2]
heapq.heapify(v)
print("heapq:", v, heapq.nsmallest(3, v))
```

Modulul `heapq` din biblioteca standard implementează exact aceste operații pentru un min-heap. Pentru un max-heap se folosesc de obicei valorile cu semn schimbat. Extragerea repetată a minimului sortează lista: aceasta este ideea sortării prin ansamblu (heapsort), O(n log n).

:::exemplu
## Verifică-te
1. Un arbore binar are preordinea `1 2 4 5 3 6` și inordinea `4 2 5 1 6 3`. Care este postordinea?
2. În reprezentarea cu listă a unui heap, pe ce poziție se află părintele nodului de la poziția 9?
3. Ce înălțime are, cel puțin, un arbore binar cu 100 de noduri?

Răspunsuri: 1) `4 5 2 6 3 1`. 2) Poziția (9 − 1) // 2 = 4. 3) 6, cu înălțimea măsurată în muchii: un arbore binar de înălțime 5 are cel mult 2⁶ − 1 = 63 de noduri, prea puține.
:::
