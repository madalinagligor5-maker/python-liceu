---
titlu: Din C++ în Python: echivalențele de care ai nevoie la catedră
titlu_seo: Din C++ în Python, pentru profesori
slug: din-cpp-in-python
ordine: 2
gratuit: da
capitol: C.5.A Limbajul Python · C.5.B Limbajul C++
descriere: Citire și afișare, tipuri, operatori, structuri de control, vectori, string, struct, transmiterea parametrilor, fișiere și STL — fiecare cu echivalentul din Python.
module: IX/fisiere-text-deschidere-citire-scriere-inchidere, IX/subprograme-functii-definire-si-apel, X/clasa-str-indexare-slicing-concatenare-comparare
---

Dacă ai predat ani la rând în C++, nu începi Python de la zero. Algoritmii sunt aceiași, se schimbă doar felul în care îi scrii. Lecția pune față în față construcțiile pe care le folosești zilnic și echivalentul lor în Python, cu accent pe diferențele care schimbă rezultatul unui program, nu doar sintaxa.

## Citirea și afișarea datelor

În C++ citești cu `cin >>`, iar separatorii (spații sau rânduri noi) sunt ignorați. În Python, `input()` citește **un rând întreg**, ca text. Conversia și separarea le faci tu.

```cpp
int n, a, b;
cin >> n;
cin >> a >> b;
```

```python
linie_n = "5"      # primul rând citit de la tastatură
linie_ab = "3 8"   # al doilea rând

n = int(linie_n)
a, b = map(int, linie_ab.split())
print(n, a + b)
```

În program scrii direct `n = int(input())` și `a, b = map(int, input().split())`. Un șir de n numere date pe un rând se citește cu `v = list(map(int, input().split()))`.

:::atentie
## Diferența care contează
`int(input())` eșuează dacă pe rând sunt două numere: `int("3 8")` dă `ValueError`. Dacă enunțul spune „pe primul rând se află n, apoi n numere pe rândul următor”, citirea se face pe rânduri, nu număr cu număr ca în C++.
:::

Pentru afișare, `print` pune implicit un spațiu între valori și un rând nou la final. Parametrii `sep` și `end` schimbă aceste valori, iar f-string-urile înlocuiesc manipulatorii de format.

```python
v = [4, 7, 1]
print(*v)
print(*v, sep=", ")
print("fără rând nou", end=" | ")
print("continuare")
x = 3.14159
print(f"{x:.2f}")
```

## Tipuri de date

- `int` nu are limită de mărime: nu există depășire ca la `int` sau `long long`. `2 ** 100` se calculează exact.
- Nu există tipul `char`: un caracter este un `str` de lungime 1. Codul se obține cu `ord`, iar caracterul din cod cu `chr`.
- `bool` are valorile `True` și `False` (cu majusculă) și se comportă ca 1 și 0 în calcule.
- Nu declari tipul variabilelor: tipul aparține valorii, nu numelui.

```python
print(2 ** 100)
print(ord("A"), chr(97))
print(True + True)
c = "m"
print(chr(ord(c) + 1))
```

## Operatori

- `&&`, `||`, `!` devin `and`, `or`, `not`.
- `++` și `--` nu există: scrii `i += 1`.
- Operatorul ternar `c ? a : b` devine `a if c else b`.
- `/` dă mereu un număr real. Pentru câtul întreg folosești `//`. Atenție la numere negative: Python rotunjește în jos, C++ trunchiază spre zero (vezi lecția despre capcanele limbajului).

```python
x = 7
paritate = "par" if x % 2 == 0 else "impar"
print(paritate, 7 / 2, 7 // 2)
print(not (x > 5 and x < 10))
```

## Structuri de control

`for` din C++ devine o parcurgere a unei secvențe. `range(a, b, pas)` produce valorile de la `a` până la `b`, fără `b`.

```cpp
for (int i = 1; i <= n; i++) ...
for (int i = n; i >= 1; i--) ...
```

```python
n = 5
print(list(range(1, n + 1)))
print(list(range(n, 0, -1)))
```

Nu există `do ... while`. Folosești `while True` cu `break` la final. Pentru `switch` ai `match` (din Python 3.10) sau un lanț `if / elif`.

```python
n = 0
while True:
    n += 1
    if n * n > 50:
        break
print(n)
```

Blocurile sunt delimitate prin indentare, nu prin acolade. Indentarea face parte din sintaxă: o linie mutată spre stânga iese din buclă.

## Tablouri: de la vectori la liste

O listă Python se folosește ca un vector care își schimbă singur dimensiunea. Indicii pornesc de la 0, iar indicii negativi numără de la final.

```python
v = [5, 2, 9]
v.append(4)
print(len(v), v[0], v[-1])
print(v[1:3])
```

O matrice cu n linii și m coloane se construiește cu o expresie generatoare, nu prin multiplicarea unei liste (care ar repeta aceeași linie):

```python
n, m = 2, 3
a = [[0] * m for _ in range(n)]
a[1][2] = 8
for linie in a:
    print(*linie)
```

## Șiruri de caractere

`str` seamănă cu `string` din C++, dar **nu se poate modifica pe loc**. Metodele (`replace`, `upper`, `strip`) întorc un șir nou. Ca să schimbi un caracter, construiești alt șir. `find` întoarce poziția primei apariții sau `-1` dacă subșirul lipsește (nu `string::npos`).

```python
s = "informatica"
s = s[:2] + "F" + s[3:]
print(s)
print(s.find("rm"), s.find("xyz"), s.count("a"), "ma" in s)
print("a,b,,c".split(","))
print("-".join(["2027", "06", "15"]))
```

## De la `struct` la clase și dicționare

O înregistrare se poate modela cu o clasă, cu un dicționar sau cu un tuplu. Pentru tema despre clase și obiecte, varianta cu clasă este cea cerută.

```python
class Elev:
    def __init__(self, nume, medie):
        self.nume = nume
        self.medie = medie

elevi = [Elev("Ana", 9.5), Elev("Mihai", 8.75)]
elevi.sort(key=lambda e: e.medie, reverse=True)
for e in elevi:
    print(e.nume, e.medie)

elev = {"nume": "Ioana", "medie": 10}
print(elev["nume"])
```

## Subprograme și transmiterea parametrilor

Nu există transmitere prin referință cu `&` și nici pointeri. Funcția primește o referință la obiect:

- un obiect mutabil (listă, dicționar) modificat pe loc în funcție se vede și în afara ei;
- o atribuire nouă a parametrului nu afectează variabila apelantului;
- mai multe rezultate se întorc ca tuplu.

```python
def min_max(v):
    return min(v), max(v)

def dubleaza(v):
    for i in range(len(v)):
        v[i] *= 2

lista = [3, 1, 4]
mic, mare = min_max(lista)
dubleaza(lista)
print(mic, mare, lista)
```

Listele înlănțuite, pe care în C++ le construiești cu pointeri, se construiesc în Python cu obiecte care se referă unele la altele:

```python
class Nod:
    def __init__(self, info, urm=None):
        self.info = info
        self.urm = urm

cap = Nod(1, Nod(2, Nod(3)))
p = cap
while p is not None:
    print(p.info, end=" ")
    p = p.urm
print()
```

## Fișiere text

`ifstream` și `ofstream` sunt înlocuite de `open`. Cu `with`, fișierul se închide automat, chiar dacă apare o eroare.

```python
with open("date.txt", "w") as f:
    f.write("3\n10 20 30\n")

with open("date.txt") as f:
    n = int(f.readline())
    v = list(map(int, f.readline().split()))
print(n, sum(v))
```

## Echivalențe pentru STL

- `vector` → `list`; `sort(v.begin(), v.end())` → `v.sort()` sau `sorted(v)`
- `set` → `set` (fără ordine garantată; pentru ordine, `sorted(m)`)
- `map` → `dict`
- `stack` → `list`, cu `append` și `pop`
- `queue` → `collections.deque`, cu `append` și `popleft`
- `priority_queue` → modulul `heapq` (heap de minim)

```python
from collections import deque
import heapq

coada = deque([1, 2])
coada.append(3)
print(coada.popleft(), list(coada))

h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
print(heapq.heappop(h), heapq.heappop(h))
```

:::tip
## Cum predai trecerea
Când elevii au învățat deja C++, scrie aceeași problemă în ambele limbaje, una lângă alta. Diferențele de sintaxă se observă imediat. Insistă pe cele care schimbă rezultatul: citirea pe rânduri, împărțirea cu numere negative, imutabilitatea șirurilor și copierea listelor.
:::
