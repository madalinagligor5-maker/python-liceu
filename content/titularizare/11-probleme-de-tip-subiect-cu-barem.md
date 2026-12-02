---
titlu: Patru probleme de tip subiect, rezolvate în Python, cu barem pe pași
titlu_seo: Probleme rezolvate Python cu barem, titularizare
slug: probleme-de-tip-subiect-cu-barem
ordine: 11
gratuit: nu
capitol: C.3 Algoritmi · C.4 Metode · C.5.A Python
descriere: Subsecvența de sumă maximă eficientă, criptare Vigenère cu sumă de control Fletcher, zone într-o matrice prin umplere și cel mai lung subșir crescător cu reconstituire. Cu barem.
module: X/cifrul-vigenere, X/suma-de-control-algoritmul-lui-fletcher, X/algoritmi-de-umplere-flood-fill, XI/programare-dinamica
---

Problemele de mai jos sunt construite pentru exersare. Nu sunt subiecte oficiale, iar baremele sunt orientative. Fiecare combină mai multe teme din programă și cere o soluție eficientă, așa cum se întâmplă de obicei la proba scrisă. Rezolvă-le întâi singur, cu limită de timp, și abia apoi citește rezolvarea și baremul. Datele sunt scrise direct în cod, ca exemplele să ruleze în pagină. Într-un subiect real s-ar citi din fișier sau de la tastatură.

## Problema 1. Cea mai bună perioadă

**Enunț.** Se dă un șir de n numere întregi (n ≤ 10⁶), reprezentând câștigul zilnic al unui magazin, care poate fi și negativ. Determinați suma maximă a unei secvențe de zile consecutive și zilele de început și de sfârșit ale secvenței (numerotate de la 1). Se cere un algoritm eficient din punctul de vedere al timpului de executare.

**Exemplu.** Pentru `-2 3 -1 4 -6 2 5 -3`, suma maximă este 7, obținută pentru zilele 6–7 (2 + 5). Secvența 2–4 (3 − 1 + 4) are suma 6, deci mai mică.

```python
def secventa_maxima(v):
    best = v[0]
    best_st = best_dr = 0
    suma, st = 0, 0
    for i, x in enumerate(v):
        if suma <= 0:          # o sumă nepozitivă nu ajută continuarea
            suma, st = x, i
        else:
            suma += x
        if suma > best:
            best, best_st, best_dr = suma, st, i
    return best, best_st + 1, best_dr + 1

print(secventa_maxima([-2, 3, -1, 4, -6, 2, 5, -3]))
print(secventa_maxima([-5, -2, -8]))
```

**Ideea.** Parcurgi șirul o singură dată și păstrezi suma celei mai bune secvențe care se termină în ziua curentă. Dacă această sumă a devenit nepozitivă, o secvență nouă care începe azi e cel puțin la fel de bună. Complexitatea este O(n), cu memorie suplimentară O(1).

**Barem orientativ (10 puncte).**

- citirea datelor și structura corectă a programului: 1 p;
- ideea corectă de calcul al sumei maxime: 3 p;
- determinarea corectă a capetelor secvenței: 2 p;
- tratarea cazului în care toate valorile sunt negative (rezultatul este cel mai mare element, nu 0): 1 p;
- eficiența: O(n) primește 3 p, iar o soluție O(n²) corectă primește 1 p din acestea. O soluție O(n³) nu primește puncte la eficiență.

:::atentie
## Greșeala care costă
Inițializarea cu `best = 0` dă răspunsul 0 pentru un șir cu toate valorile negative. Al doilea test de mai sus verifică exact acest caz.
:::

## Problema 2. Mesaj criptat cu verificare

**Enunț.** Un mesaj format din litere mari ale alfabetului englez se criptează cu cifrul Vigenère, folosind o cheie formată tot din litere mari. Pentru verificarea integrității, la mesajul criptat se adaugă suma de control Fletcher-16, calculată pe codurile ASCII ale caracterelor criptate. Scrieți funcțiile `cripteaza(mesaj, cheie)`, `decripteaza(text, cheie)` și `fletcher16(text)`. Arătați că o singură literă modificată schimbă suma de control.

```python
def cripteaza(mesaj, cheie):
    rez = []
    for i, c in enumerate(mesaj):
        deplasare = ord(cheie[i % len(cheie)]) - ord("A")
        rez.append(chr((ord(c) - ord("A") + deplasare) % 26 + ord("A")))
    return "".join(rez)

def decripteaza(text, cheie):
    rez = []
    for i, c in enumerate(text):
        deplasare = ord(cheie[i % len(cheie)]) - ord("A")
        rez.append(chr((ord(c) - ord("A") - deplasare) % 26 + ord("A")))
    return "".join(rez)

def fletcher16(text):
    s1 = s2 = 0
    for c in text:
        s1 = (s1 + ord(c)) % 255
        s2 = (s2 + s1) % 255
    return (s2 << 8) | s1

criptat = cripteaza("TITULARIZARE", "PYTHON")
print(criptat, decripteaza(criptat, "PYTHON"))
print(fletcher16(criptat))
alterat = criptat[:3] + ("A" if criptat[3] != "A" else "B") + criptat[4:]
print(alterat, fletcher16(alterat))
print(fletcher16("AB"), fletcher16("BA"))
```

**Ideea.** Vigenère aplică fiecărei litere o deplasare Cezar dată de litera corespunzătoare din cheie, repetată ciclic. Fletcher păstrează două sume. A doua sumă adună sumele parțiale, deci depinde și de **ordinea** caracterelor: ultima linie arată că „AB” și „BA” au sume de control diferite, ceea ce o sumă simplă a codurilor n-ar detecta.

**Barem orientativ (10 puncte).**

- criptarea: deplasarea corectă, cu cheia repetată ciclic (`i % len(cheie)`): 3 p;
- decriptarea, inclusiv revenirea corectă în alfabet cu `% 26`: 2 p;
- suma de control: cele două sume, cu modulo 255, combinate corect: 3 p;
- demonstrarea detectării unei modificări: 1 p;
- organizarea în funcții, cu parametri și valori întoarse: 1 p.

## Problema 3. Zone într-o hartă

**Enunț.** O hartă e o matrice cu n linii și m coloane (n, m ≤ 1000), cu valori 1 (uscat) și 0 (apă). Două celule de uscat aparțin aceleiași insule dacă sunt vecine pe orizontală sau pe verticală. Afișați numărul de insule și aria celei mai mari.

```python
from collections import deque

harta = [
    "11000110",
    "11000100",
    "00100000",
    "00011011",
    "10011011",
]
a = [[int(c) for c in linie] for linie in harta]
n, m = len(a), len(a[0])

def umple(i0, j0):
    coada = deque([(i0, j0)])
    a[i0][j0] = 0              # marcăm celula ca vizitată
    arie = 0
    while coada:
        i, j = coada.popleft()
        arie += 1
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            x, y = i + di, j + dj
            if 0 <= x < n and 0 <= y < m and a[x][y] == 1:
                a[x][y] = 0
                coada.append((x, y))
    return arie

arii = []
for i in range(n):
    for j in range(m):
        if a[i][j] == 1:
            arii.append(umple(i, j))
print(len(arii), max(arii), arii)
```

**Ideea.** Fiecare celulă de uscat încă nevizitată pornește o umplere (Flood Fill), care marchează toată insula și îi numără celulele. Complexitatea este O(n · m), pentru că fiecare celulă intră o singură dată în coadă.

:::tip
## De ce iterativ, nu recursiv
O umplere recursivă e mai scurtă, dar pe o hartă de 1000 × 1000 numai uscat, adâncimea recursivității ajunge la un milion, mult peste limita implicită din Python. Varianta cu coadă nu are această problemă. La un barem care cere „algoritm eficient”, observația aceasta poate face diferența.
:::

**Barem orientativ (10 puncte).**

- reprezentarea corectă a hărții: 1 p;
- parcurgerea vecinilor, cu verificarea marginilor: 2 p;
- marcarea celulelor vizitate (fără ea, programul ciclează sau numără de mai multe ori): 2 p;
- numărarea insulelor: 2 p;
- aria maximă: 2 p;
- complexitate O(n · m): 1 p.

## Problema 4. Cel mai lung subșir crescător

**Enunț.** Se dă un șir de n numere naturale (n ≤ 5000). Determinați lungimea maximă a unui subșir strict crescător (elemente nu neapărat consecutive) și afișați un astfel de subșir.

```python
def subsir_crescator(v):
    n = len(v)
    lung = [1] * n          # lung[i] = lungimea maximă a unui subșir care se termină cu v[i]
    pred = [-1] * n
    for i in range(n):
        for j in range(i):
            if v[j] < v[i] and lung[j] + 1 > lung[i]:
                lung[i] = lung[j] + 1
                pred[i] = j
    k = max(range(n), key=lambda i: lung[i])
    subsir = []
    while k != -1:
        subsir.append(v[k])
        k = pred[k]
    return max(lung), subsir[::-1]

print(subsir_crescator([5, 2, 8, 6, 3, 6, 9, 7]))
print(subsir_crescator([4, 4, 4]))
```

**Ideea.** Programare dinamică. Subproblema este cel mai lung subșir crescător care **se termină** pe poziția i. Relația de recurență: `lung[i] = 1 + max(lung[j])` pentru j < i cu v[j] < v[i]. Vectorul `pred` permite reconstituirea. Complexitatea este O(n²), suficientă pentru n ≤ 5000. Există și o variantă O(n log n), cu căutare binară, dar nu e necesară la aceste limite.

**Barem orientativ (10 puncte).**

- definirea corectă a subproblemei (subșirul care se termină în i): 2 p;
- relația de recurență, cu inegalitate strictă: 3 p;
- lungimea maximă: 1 p;
- reconstituirea unui subșir: 3 p;
- eficiență polinomială (o generare a tuturor subșirurilor, exponențială, nu primește acest punct): 1 p.

:::exemplu
## Verifică-te
1. Ce întoarce `secventa_maxima([1, -1, 1, -1, 1])` și ce secvență alege funcția, dintre cele cu sumă maximă?
2. Câte insule ar avea harta din problema 3 dacă vecinătatea ar include și diagonalele?
3. Pentru șirul `[3, 1, 2]`, care este lungimea subșirului crescător maximal și care subșir îl găsește funcția?

Răspunsuri: 1) `(1, 1, 1)`: suma maximă este 1, iar funcția păstrează prima secvență găsită (ziua 1), pentru că actualizează doar la o sumă strict mai mare. 2) 4 insule: celula izolată din mijloc (rândul 3, coloana 3) unește pe diagonală insula din stânga sus cu cea din mijlocul de jos. Celelalte trei insule rămân separate. 3) Lungimea 2, subșirul `[1, 2]`.
:::
