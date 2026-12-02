---
titlu: Capcanele limbajului Python: ce trebuie să știi sigur la proba de specialitate
titlu_seo: Capcane Python pentru titularizare
slug: capcanele-limbajului-python
ordine: 1
gratuit: da
capitol: C.5.A Limbajul Python
descriere: Referințe și copii, obiecte mutabile, împărțirea cu numere negative, argumente implicite, domeniul variabilelor, sort() și sorted(). Cu exemple rulabile.
module: IX/clasa-list-operatori-de-baza, IX/variabile-locale-si-globale-transmiterea-prin-parametri, X/clasa-tuple-operatori-si-metode
---

Python arată simplu, iar tocmai de aceea e ușor să ratezi detaliile. Un subiect de tip „ce afișează secvența?” se poate construi exact pe aceste detalii, iar la clasă sunt locurile în care elevii se blochează cel mai des. Lecția adună zece situații în care intuiția adusă din alt limbaj sau din matematică te poate păcăli. Rulează fiecare exemplu, dar încearcă întâi să prezici rezultatul.

## 1. O variabilă este un nume, nu o cutie

În Python, o atribuire nu copiază valoarea. Leagă un nume de un obiect. După `b = a`, ambele nume indică aceeași listă, deci o modificare făcută prin `b` se vede și prin `a`.

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(a is b)
```

Ca să obții o copie independentă a unei liste simple, folosești `a.copy()`, `a[:]` sau `list(a)`.

```python
a = [1, 2, 3]
c = a.copy()
c.append(4)
print(a, c)
print(a is c)
```

## 2. Copia superficială și matricea care se modifică „singură”

`copy()` copiază doar primul nivel. O listă de liste copiată superficial împarte în continuare listele interioare. Aceeași problemă apare la construcția `[[0] * 3] * 3`, care creează o singură listă interioară, referită de trei ori.

```python
m = [[0] * 3] * 3
m[0][0] = 7
print(m)

corect = [[0] * 3 for _ in range(3)]
corect[0][0] = 7
print(corect)
```

Pentru o copie completă a unei structuri imbricate folosești `copy.deepcopy`.

```python
import copy

a = [[1, 2], [3, 4]]
superficial = a.copy()
complet = copy.deepcopy(a)
a[0].append(99)
print(superficial)
print(complet)
```

:::tip
## La clasă
Desenează pe tablă numele ca etichete și obiectele ca dreptunghiuri, cu săgeți între ele. Elevii care văd două săgeți spre același dreptunghi înțeleg imediat de ce `b.append(4)` modifică și `a`.
:::

## 3. Șirurile și tuplurile nu se pot modifica

`str` și `tuple` sunt imutabile: nu poți schimba un caracter sau un element pe loc. Metodele de șir întorc un șir nou, iar originalul rămâne neschimbat.

```python
s = "titularizare"
s.upper()
print(s)
s = s.upper()
print(s)

try:
    s[0] = "X"
except TypeError as e:
    print("Eroare:", e)
```

Un tuplu cu un singur element se scrie cu virgulă: `(5,)`. Fără virgulă, `(5)` este doar numărul 5 între paranteze.

```python
print(type((5)), type((5,)))
```

Atenție: un tuplu poate conține o listă, iar lista din el se poate modifica. Tuplul rămâne imutabil, dar doar în sensul că nu i se schimbă elementele (referințele).

```python
t = (1, [2, 3])
t[1].append(4)
print(t)
```

## 4. Împărțirea cu numere negative

Operatorul `/` dă mereu un rezultat real. `//` rotunjește în jos, spre minus infinit, iar `%` are semnul împărțitorului. Pentru numere pozitive totul arată ca în C++, dar la numere negative rezultatele diferă.

```python
print(7 / 2, 7 // 2, 7 % 2)
print(-7 // 2, -7 % 2)
print(7 // -2, 7 % -2)
```

În C++, `-7 / 2` este `-3`, iar `-7 % 2` este `-1`, pentru că împărțirea întreagă trunchiază spre zero. În Python, relația `a == (a // b) * b + a % b` rămâne adevărată, dar cu rotunjire în jos.

:::atentie
## Unde apare în probleme
Prelucrarea cifrelor unui număr negativ cu `n % 10` și `n // 10` nu se oprește unde te aștepți: `-123 % 10` este `7`, nu `-3`. Lucrează cu `abs(n)` și păstrează semnul separat.
:::

## 5. Comparații înlănțuite, `is` și `==`

`1 < x < 10` este o singură expresie, echivalentă cu `1 < x and x < 10`. `==` compară valori, iar `is` verifică dacă două nume indică același obiect. Folosește `is` doar pentru `None`.

```python
x = 5
print(1 < x < 10)
print(1 < x > 3)

a = [1, 2]
b = [1, 2]
print(a == b, a is b)
```

## 6. Argumentul implicit care „ține minte”

Valoarea implicită a unui parametru se evaluează o singură dată, la definirea funcției. Dacă ea este o listă și funcția o modifică, modificarea se păstrează între apeluri.

```python
def adauga(x, lista=[]):
    lista.append(x)
    return lista

print(adauga(1))
print(adauga(2))
```

Forma corectă folosește `None` și creează lista în interiorul funcției.

```python
def adauga(x, lista=None):
    if lista is None:
        lista = []
    lista.append(x)
    return lista

print(adauga(1))
print(adauga(2))
```

## 7. Domeniul variabilelor

Dacă o funcție atribuie o valoare unui nume, numele devine local în toată funcția, chiar și înaintea atribuirii. De aici vine `UnboundLocalError`. Pentru o variabilă globală folosești `global`, iar pentru una din funcția exterioară, `nonlocal`.

```python
contor = 0

def creste_gresit():
    try:
        contor += 1
    except UnboundLocalError as e:
        print("Eroare:", e)

def creste():
    global contor
    contor += 1

creste_gresit()
creste()
print(contor)
```

Transmiterea parametrilor merge în același fel: funcția primește o referință la obiect. O listă primită ca parametru poate fi modificată pe loc, dar o atribuire nouă în funcție nu schimbă variabila apelantului.

```python
def modifica(lista):
    lista.append(0)
    lista = [9, 9]

v = [1, 2]
modifica(v)
print(v)
```

## 8. Ștergerea din listă în timpul parcurgerii

Dacă elimini elemente din lista pe care o parcurgi cu `for`, indicii se decalează și unele elemente sunt sărite.

```python
v = [2, 2, 3, 4, 4]
for x in v:
    if x % 2 == 0:
        v.remove(x)
print(v)
```

Construiește o listă nouă sau parcurge o copie:

```python
v = [2, 2, 3, 4, 4]
v = [x for x in v if x % 2 != 0]
print(v)
```

## 9. `sort()` și `sorted()`

`lista.sort()` sortează pe loc și întoarce `None`. `sorted(lista)` întoarce o listă nouă, iar originalul rămâne neschimbat. O greșeală frecventă este `v = v.sort()`.

```python
v = [3, 1, 2]
rezultat = v.sort()
print(rezultat, v)

w = [3, 1, 2]
print(sorted(w), w)
print(sorted(["mere", "Pere", "banane"]))
print(sorted(["mere", "Pere", "banane"], key=str.lower))
```

Comparația șirurilor este lexicografică după codurile caracterelor, așa că literele mari vin înaintea celor mici.

## 10. Ordinea în mulțimi și dicționare

Un dicționar păstrează ordinea în care au fost inserate cheile (garantat începând cu Python 3.7). O mulțime nu are o ordine pe care să te poți baza, deci un subiect corect formulat nu cere ordinea exactă de afișare a unui `set`.

```python
d = {"c": 3, "a": 1, "b": 2}
print(list(d))

m = {3, 1, 2}
print(sorted(m))
print(2 in m, 5 in m)
```

## Verifică-te

Încearcă să răspunzi înainte să rulezi codul de mai jos: ce afișează fiecare linie?

```python
a = [1, 2]
b = a
a = a + [3]
print(b)

x = [[]] * 2
x[0].append(1)
print(x)

print(-9 // 4, -9 % 4)

s = "abc"
s.replace("a", "z")
print(s)

print(sorted({"b": 1, "a": 2}))
```

:::exemplu
## Explicații
1. `a = a + [3]` creează o listă nouă și leagă numele `a` de ea, iar `b` rămâne la lista veche: `[1, 2]`. Cu `a += [3]` lista ar fi fost modificată pe loc și `b` ar fi afișat `[1, 2, 3]`.
2. `[[]] * 2` repetă aceeași listă interioară: `[[1], [1]]`.
3. `-9 // 4` este `-3` (rotunjire în jos), iar `-9 % 4` este `3`.
4. `replace` întoarce un șir nou, care nu este salvat: se afișează `abc`.
5. `sorted` pe un dicționar sortează cheile: `['a', 'b']`.
:::
