---
titlu: Algoritmii pe grafuri din programă, comparați pe același graf
titlu_seo: Algoritmi pe grafuri pentru titularizare
slug: algoritmi-pe-grafuri
ordine: 4
gratuit: nu
capitol: C.1 și C.3 Grafuri
descriere: BFS, DFS, Roy-Warshall, Dijkstra, Roy-Floyd, Prim și Kruskal în Python: ce problemă rezolvă fiecare, ce condiții cer, complexitatea și greșelile care schimbă rezultatul.
module: XI/reprezentarea-grafurilor-matrice-liste-de-adiacenta, XI/parcurgerea-grafurilor-bfs, XI/drumuri-de-cost-minim-algoritmul-lui-dijkstra, XI/drumuri-de-cost-minim-algoritmul-roy-floyd, XI/arbore-de-acoperire-minim-algoritmul-lui-prim, XI/arbore-de-acoperire-minim-algoritmul-lui-kruskal
---

Programa cere șapte algoritmi pe grafuri. Luați separat, fiecare e simplu. Dificultatea, la proba scrisă și la clasă, este să știi **pe care îl alegi** și ce condiții trebuie să îndeplinească graful. Lecția îi rulează pe toți pe același graf, ca să vezi direct ce calculează fiecare și unde diferă.

## Graful de lucru și reprezentarea lui

Folosim un graf neorientat, ponderat, cu 6 noduri numerotate de la 1. Pentru algoritmii care cer matrice păstrăm și o matrice de costuri.

```python
INF = float("inf")
n = 6
muchii = [(1, 2, 7), (1, 3, 9), (1, 6, 14), (2, 3, 10), (2, 4, 15),
          (3, 4, 11), (3, 6, 2), (4, 5, 6), (5, 6, 9)]

# liste de adiacență: nod -> listă de (vecin, cost)
adiacenta = {i: [] for i in range(1, n + 1)}
for x, y, c in muchii:
    adiacenta[x].append((y, c))
    adiacenta[y].append((x, c))

# matrice de costuri, indexată de la 1 (linia și coloana 0 nu se folosesc)
cost = [[INF] * (n + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    cost[i][i] = 0
for x, y, c in muchii:
    cost[x][y] = cost[y][x] = c

print(adiacenta[3])
print(cost[3][1:])
```

Matricea ocupă n² locuri și răspunde în timp constant la întrebarea „există muchia (x, y)?”. Listele de adiacență ocupă n + m locuri și sunt potrivite pentru parcurgeri pe grafuri rare. Alegerea reprezentării schimbă complexitatea: BFS pe matrice este O(n²), pe liste O(n + m).

## BFS: drumuri cu cel mai mic număr de muchii

Parcurgerea în lățime vizitează nodurile în ordinea distanței (în număr de muchii) față de nodul de start. Coada se implementează cu `collections.deque`: `list.pop(0)` ar costa O(n) la fiecare extragere.

```python
from collections import deque

INF = float("inf")
n = 6
muchii = [(1, 2, 7), (1, 3, 9), (1, 6, 14), (2, 3, 10), (2, 4, 15),
          (3, 4, 11), (3, 6, 2), (4, 5, 6), (5, 6, 9)]
adiacenta = {i: [] for i in range(1, n + 1)}
for x, y, c in muchii:
    adiacenta[x].append(y)
    adiacenta[y].append(x)

def bfs(start):
    dist = {start: 0}
    ordine = [start]
    coada = deque([start])
    while coada:
        x = coada.popleft()
        for y in sorted(adiacenta[x]):
            if y not in dist:
                dist[y] = dist[x] + 1
                ordine.append(y)
                coada.append(y)
    return ordine, dist

ordine, dist = bfs(1)
print("ordine:", ordine)
print("număr de muchii:", dist)
```

:::atentie
## Capcană frecventă
BFS ignoră costurile. Drumul de la 1 la 5 cu cele mai puține muchii (1–6–5, cost 23) nu este drumul cel mai ieftin (1–3–6–5, cost 20). Dacă problema vorbește de cost, BFS nu e algoritmul potrivit.
:::

Ordinea de vizitare depinde de ordinea vecinilor. Un enunț care cere „ordinea BFS” trebuie să precizeze regula (de obicei: vecinii în ordine crescătoare), altfel are mai multe răspunsuri corecte.

## DFS: explorare în adâncime

DFS merge cât de departe poate înainte să revină. Varianta recursivă e cea mai scurtă. Pe grafuri mari poate depăși limita de recursivitate a interpretorului, iar varianta cu stivă explicită evită problema.

```python
n = 6
muchii = [(1, 2), (1, 3), (1, 6), (2, 3), (2, 4), (3, 4), (3, 6), (4, 5), (5, 6)]
adiacenta = {i: [] for i in range(1, n + 1)}
for x, y in muchii:
    adiacenta[x].append(y)
    adiacenta[y].append(x)

def dfs(x, vizitat, ordine):
    vizitat.add(x)
    ordine.append(x)
    for y in sorted(adiacenta[x]):
        if y not in vizitat:
            dfs(y, vizitat, ordine)
    return ordine

def dfs_iterativ(start):
    vizitat, ordine = set(), []
    stiva = [start]
    while stiva:
        x = stiva.pop()
        if x in vizitat:
            continue
        vizitat.add(x)
        ordine.append(x)
        for y in sorted(adiacenta[x], reverse=True):
            if y not in vizitat:
                stiva.append(y)
    return ordine

print(dfs(1, set(), []))
print(dfs_iterativ(1))
```

Vecinii se pun pe stivă în ordine descrescătoare ca să fie scoși în ordine crescătoare. Altfel cele două variante dau ordini diferite. DFS stă la baza testului de conexitate (o parcurgere atinge toate nodurile?) și a numărării componentelor conexe.

## Roy-Warshall: există drum de la i la j?

Algoritmul calculează matricea drumurilor (închiderea tranzitivă). Funcționează pe grafuri orientate și neorientate. Ordinea buclelor contează: nodul intermediar `k` trebuie să fie în bucla **exterioară**.

```python
n = 4
arce = [(1, 2), (2, 3), (4, 1)]
d = [[0] * (n + 1) for _ in range(n + 1)]
for x, y in arce:
    d[x][y] = 1

for k in range(1, n + 1):
    for i in range(1, n + 1):
        for j in range(1, n + 1):
            if d[i][k] and d[k][j]:
                d[i][j] = 1

for i in range(1, n + 1):
    print(*d[i][1:])
```

Rezultatul arată, de exemplu, că din 4 se ajunge în 3 (prin 1 și 2), dar din 3 nu se ajunge nicăieri. Complexitatea este O(n³), indiferent de numărul de arce.

## Dijkstra: costuri minime de la un nod

Dijkstra calculează costul minim de la un nod la toate celelalte, **cu condiția ca toate costurile să fie nenegative**. Cu o coadă de priorități (`heapq`), complexitatea este O(m log n).

```python
import heapq

INF = float("inf")
n = 6
muchii = [(1, 2, 7), (1, 3, 9), (1, 6, 14), (2, 3, 10), (2, 4, 15),
          (3, 4, 11), (3, 6, 2), (4, 5, 6), (5, 6, 9)]
adiacenta = {i: [] for i in range(1, n + 1)}
for x, y, c in muchii:
    adiacenta[x].append((y, c))
    adiacenta[y].append((x, c))

def dijkstra(start):
    dist = {i: INF for i in adiacenta}
    pred = {i: None for i in adiacenta}
    dist[start] = 0
    heap = [(0, start)]
    while heap:
        d, x = heapq.heappop(heap)
        if d > dist[x]:
            continue  # intrare veche din heap
        for y, c in adiacenta[x]:
            if d + c < dist[y]:
                dist[y] = d + c
                pred[y] = x
                heapq.heappush(heap, (dist[y], y))
    return dist, pred

def drum(pred, tinta):
    rez = []
    while tinta is not None:
        rez.append(tinta)
        tinta = pred[tinta]
    return rez[::-1]

dist, pred = dijkstra(1)
print(dist)
print("drum 1 -> 5:", drum(pred, 5))
```

Ce se întâmplă cu un cost negativ? Pe graful orientat de mai jos, Dijkstra fixează nodul 3 cu costul 2 înainte să descopere drumul 1–2–3, de cost 5 − 4 = 1.

```python
import heapq

INF = float("inf")
arce = {1: [(2, 5), (3, 2)], 2: [(3, -4)], 3: []}

def dijkstra_cu_vizitat(start):
    dist = {i: INF for i in arce}
    dist[start] = 0
    fixat = set()
    heap = [(0, start)]
    while heap:
        d, x = heapq.heappop(heap)
        if x in fixat:
            continue
        fixat.add(x)
        for y, c in arce[x]:
            if y not in fixat and d + c < dist[y]:
                dist[y] = d + c
                heapq.heappush(heap, (dist[y], y))
    return dist

print(dijkstra_cu_vizitat(1))
```

Răspunsul corect pentru nodul 3 este 1, nu 2. Pentru costuri negative (fără circuite de cost negativ) folosești Roy-Floyd sau Bellman-Ford. Bellman-Ford nu este în programă.

## Roy-Floyd: costuri minime între toate perechile

Roy-Floyd are aceeași structură de bucle ca Roy-Warshall, dar calculează costuri. Admite costuri negative, cu condiția să nu existe circuite de cost negativ. Matricea `urm` permite reconstituirea drumului.

```python
INF = float("inf")
n = 6
muchii = [(1, 2, 7), (1, 3, 9), (1, 6, 14), (2, 3, 10), (2, 4, 15),
          (3, 4, 11), (3, 6, 2), (4, 5, 6), (5, 6, 9)]
d = [[INF] * (n + 1) for _ in range(n + 1)]
urm = [[None] * (n + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    d[i][i] = 0
    urm[i][i] = i
for x, y, c in muchii:
    d[x][y] = d[y][x] = c
    urm[x][y], urm[y][x] = y, x

for k in range(1, n + 1):
    for i in range(1, n + 1):
        for j in range(1, n + 1):
            if d[i][k] + d[k][j] < d[i][j]:
                d[i][j] = d[i][k] + d[k][j]
                urm[i][j] = urm[i][k]

def drum(i, j):
    rez = [i]
    while i != j:
        i = urm[i][j]
        rez.append(i)
    return rez

print(d[1][1:])
print(d[4][1:])
print("drum 2 -> 6:", drum(2, 6))
```

Prima linie coincide cu rezultatul lui Dijkstra pornit din 1. Pentru un singur nod de start, Dijkstra este mai rapid: O(m log n), față de O(n³).

## Prim și Kruskal: arborele parțial de cost minim

Ambii algoritmi construiesc un arbore parțial de cost minim al unui graf neorientat conex, cu strategie greedy:

- **Prim** crește un singur arbore pornind dintr-un nod și adaugă mereu muchia cea mai ieftină care iese din el;
- **Kruskal** sortează toate muchiile și le adaugă pe rând pe cele care nu formează ciclu. Verificarea „formează ciclu?” se face cu păduri de mulțimi disjuncte.

```python
import heapq

n = 6
muchii = [(1, 2, 7), (1, 3, 9), (1, 6, 14), (2, 3, 10), (2, 4, 15),
          (3, 4, 11), (3, 6, 2), (4, 5, 6), (5, 6, 9)]
adiacenta = {i: [] for i in range(1, n + 1)}
for x, y, c in muchii:
    adiacenta[x].append((c, y))
    adiacenta[y].append((c, x))

def prim(start):
    in_arbore = {start}
    heap = [(c, start, y) for c, y in adiacenta[start]]
    heapq.heapify(heap)
    alese = []
    while heap and len(in_arbore) < n:
        c, x, y = heapq.heappop(heap)
        if y in in_arbore:
            continue
        in_arbore.add(y)
        alese.append((x, y, c))
        for c2, z in adiacenta[y]:
            if z not in in_arbore:
                heapq.heappush(heap, (c2, y, z))
    return alese

def kruskal():
    tata = list(range(n + 1))
    def radacina(x):
        while tata[x] != x:
            tata[x] = tata[tata[x]]  # scurtarea drumului
            x = tata[x]
        return x
    alese = []
    for x, y, c in sorted(muchii, key=lambda m: m[2]):
        rx, ry = radacina(x), radacina(y)
        if rx != ry:
            tata[rx] = ry
            alese.append((x, y, c))
    return alese

p, k = prim(1), kruskal()
print("Prim:   ", p, "cost", sum(c for _, _, c in p))
print("Kruskal:", k, "cost", sum(c for _, _, c in k))
```

Cei doi algoritmi pot alege muchii în altă ordine, iar când există costuri egale pot alege chiar arbori diferiți. **Costul total este însă același**. Un subiect care cere „muchiile arborelui” trebuie să precizeze algoritmul și regula de departajare.

## Recapitulare: cum alegi

- **Există drum? Câte muchii minimum?** BFS: O(n + m) pe liste.
- **Toate nodurile accesibile, componente conexe:** DFS sau BFS.
- **Există drum între orice pereche?** Roy-Warshall: O(n³).
- **Cost minim de la un nod, costuri ≥ 0:** Dijkstra: O(m log n) cu heap, O(n²) cu matrice.
- **Cost minim între toate perechile, costuri posibil negative (fără circuite negative):** Roy-Floyd: O(n³).
- **Conectezi toate nodurile cu cost total minim:** Prim (bun pe grafuri dense) sau Kruskal (bun pe grafuri rare, cu muchiile date ca listă).

:::exemplu
## Verifică-te
1. Într-un graf neorientat, toate muchiile au costul 1. Ce algoritm, mai simplu decât Dijkstra, dă costurile minime de la un nod?
2. Ce se schimbă dacă în Roy-Floyd pui bucla după `k` în interiorul buclelor după `i` și `j`?
3. Un elev spune că arborele parțial de cost minim conține drumul de cost minim dintre oricare două noduri. Găsește un contraexemplu în graful de lucru.

Răspunsuri: 1) BFS, pentru că numărul de muchii coincide cu costul. 2) Algoritmul nu mai este corect: o pereche (i, j) e actualizată înainte ca d[i][k] și d[k][j] să fie finale. 3) Arborele găsit are muchiile 1–2, 1–3, 3–6, 5–6, 4–5. În el, drumul de la 2 la 6 este 2–1–3–6, de cost 18, dar în graf drumul 2–3–6 costă doar 12. Arborele minimizează costul total al muchiilor, nu costul drumurilor dintre noduri.
:::
