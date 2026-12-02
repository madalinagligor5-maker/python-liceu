---
titlu: Programarea orientată pe obiecte în Python: constructor, destructor, acces și moștenire
titlu_seo: POO în Python pentru titularizare
slug: programare-orientata-pe-obiecte-in-python
ordine: 6
gratuit: nu
capitol: C.5.A Limbajul Python · C.1 Modelul obiectual
descriere: Atribute de instanță și de clasă, __init__ și __del__, niveluri de acces prin convenții, supraîncărcarea operatorilor, clase derivate și diferențele față de C++.
module: IX/introducere-in-programarea-orientata-pe-obiecte, XI/poo-in-python-sintaxa-class-si-constructorul, XI/poo-in-python-niveluri-de-acces-si-clase-derivate
---

Programa cere, la Python, „clasă, membri ai clasei (date și metode), obiecte, biblioteci, definirea unei clase, niveluri de acces la membrii clasei, constructor, destructor/finalizer, clasă derivată”. Termenii sunt aceiași ca în C++, dar Python îi implementează diferit: nu are `private` real, destructorul nu se apelează la un moment sigur și nu există supraîncărcare după semnătură. Lecția trece prin fiecare termen, cu exemple rulabile.

## Clasă, obiect, atribute

O clasă descrie datele (atributele) și operațiile (metodele) unui tip de obiect. Atributele de **instanță** aparțin fiecărui obiect și se creează de obicei în constructor. Atributele de **clasă** sunt comune tuturor obiectelor.

```python
class Elev:
    scoala = "Liceul Teoretic"   # atribut de clasă
    numar_elevi = 0

    def __init__(self, nume, note):
        self.nume = nume          # atribute de instanță
        self.note = note
        Elev.numar_elevi += 1

    def media(self):
        return sum(self.note) / len(self.note)

a = Elev("Ana", [9, 10, 8])
b = Elev("Radu", [7, 8])
print(a.nume, round(a.media(), 2), a.scoala)
print(Elev.numar_elevi)
```

`self` este obiectul pentru care se apelează metoda: `a.media()` înseamnă de fapt `Elev.media(a)`.

:::atentie
## Capcana atributului de clasă mutabil
Un atribut de clasă de tip listă e **comun** tuturor obiectelor. Dacă îl modifici prin `self.lista.append(...)`, modificarea se vede în toate obiectele.
:::

```python
class Clasa:
    elevi = []          # greșit: o singură listă pentru toate obiectele

    def adauga(self, nume):
        self.elevi.append(nume)

x, y = Clasa(), Clasa()
x.adauga("Ana")
print(y.elevi)

class ClasaCorecta:
    def __init__(self):
        self.elevi = []  # corect: câte o listă pentru fiecare obiect

x, y = ClasaCorecta(), ClasaCorecta()
x.elevi.append("Ana")
print(y.elevi)
```

## Constructorul

`__init__` inițializează obiectul după ce a fost creat. Fiecare clasă are un singur `__init__`: o a doua definiție o înlocuiește pe prima. „Mai mulți constructori” se obțin cu parametri impliciți sau cu metode de clasă (`@classmethod`) care întorc obiecte.

```python
class Fractie:
    def __init__(self, numarator, numitor=1):
        if numitor == 0:
            raise ValueError("numitorul nu poate fi 0")
        self.a = numarator
        self.b = numitor

    @classmethod
    def din_text(cls, text):
        a, b = text.split("/")
        return cls(int(a), int(b))

    def __str__(self):
        return f"{self.a}/{self.b}"

print(Fractie(3), Fractie(2, 5), Fractie.din_text("7/9"))
```

## Destructorul (finalizatorul)

`__del__` se apelează când obiectul urmează să fie distrus. În CPython (interpretorul standard), asta se întâmplă de regulă imediat ce nu mai există nicio referință la obiect. `del x` **nu** distruge obiectul: șterge doar numele `x`. Dacă obiectul mai este referit din altă parte, el rămâne în viață.

```python
class Resursa:
    def __init__(self, nume):
        self.nume = nume
        print("creat", nume)

    def __del__(self):
        print("distrus", self.nume)

r = Resursa("A")
alias = r
del r
print("după del r: obiectul încă există")
del alias
print("după del alias")
```

:::tip
## Ce spui la clasă
În C++, destructorul se apelează la un moment sigur (la ieșirea din bloc sau la `delete`). Python nu garantează momentul apelului lui `__del__`: îl poate amâna sau, la închiderea programului, chiar omite. Pentru eliberarea resurselor (fișiere, conexiuni) se folosește `with`, nu `__del__`.
:::

## Niveluri de acces

Python nu are `public`, `protected` și `private` impuse de compilator. Accesul se semnalează prin convenții:

- `nume`: public;
- `_nume`: „protejat”, adică intern clasei și claselor derivate. Accesul din afară e permis, dar e semnalul că nu ar trebui folosit;
- `__nume`: „privat”. Interpretorul îl redenumește în `_Clasa__nume` (*name mangling*), ca să evite conflictele cu clasele derivate.

```python
class Cont:
    def __init__(self, titular, sold):
        self.titular = titular
        self._istoric = []
        self.__sold = sold

    def depune(self, suma):
        if suma <= 0:
            raise ValueError("suma trebuie să fie pozitivă")
        self.__sold += suma
        self._istoric.append(suma)

    @property
    def sold(self):          # citire controlată, fără setter: doar citire
        return self.__sold

c = Cont("Ana", 100)
c.depune(50)
print(c.sold)
try:
    print(c.__sold)
except AttributeError as e:
    print("AttributeError:", e)
print(c._Cont__sold)
```

Ultima linie arată că accesul „privat” poate fi ocolit. Ascunderea e o convenție, nu o barieră. `@property` permite citirea controlată a unui atribut, cu sintaxa unui atribut obișnuit.

## Supraîncărcare: metode și operatori

O metodă nu poate fi supraîncărcată după numărul sau tipul parametrilor: a doua definiție cu același nume o înlocuiește pe prima. Operatorii se supraîncarcă prin **metode speciale**: `__add__` pentru `+`, `__eq__` pentru `==`, `__lt__` pentru `<`, `__str__` pentru `print`, `__len__` pentru `len`.

```python
from math import gcd

class Fractie:
    def __init__(self, a, b=1):
        d = gcd(a, b)
        self.a, self.b = a // d, b // d

    def __add__(self, alta):
        return Fractie(self.a * alta.b + alta.a * self.b, self.b * alta.b)

    def __eq__(self, alta):
        return self.a == alta.a and self.b == alta.b

    def __lt__(self, alta):
        return self.a * alta.b < alta.a * self.b

    def __str__(self):
        return f"{self.a}/{self.b}"

x, y = Fractie(1, 2), Fractie(1, 3)
print(x + y, x == Fractie(2, 4), y < x)
print(*sorted([Fractie(3, 4), x, y]))
```

Cu `__lt__` definit, obiectele se pot sorta direct cu `sorted`.

## Clase derivate

O clasă derivată moștenește atributele și metodele clasei de bază. Poate adăuga altele noi și poate **redefini** (suprascrie) metode. `super()` apelează versiunea din clasa de bază.

```python
class Forma:
    def __init__(self, nume):
        self.nume = nume

    def aria(self):
        return 0

    def descriere(self):
        return f"{self.nume} cu aria {self.aria():.2f}"

class Dreptunghi(Forma):
    def __init__(self, l, L):
        super().__init__("dreptunghi")
        self.l, self.L = l, L

    def aria(self):
        return self.l * self.L

class Patrat(Dreptunghi):
    def __init__(self, latura):
        super().__init__(latura, latura)
        self.nume = "pătrat"

class Cerc(Forma):
    def __init__(self, r):
        super().__init__("cerc")
        self.r = r

    def aria(self):
        return 3.14159 * self.r ** 2

for f in [Dreptunghi(2, 3), Patrat(4), Cerc(1)]:
    print(f.descriere())
print(isinstance(Patrat(1), Dreptunghi), issubclass(Cerc, Dreptunghi))
```

`descriere` e scrisă o singură dată, în `Forma`, dar apelează `aria` potrivită fiecărui obiect. Acesta este polimorfismul. În Python toate metodele se comportă ca metodele virtuale din C++, fără să fie nevoie de `virtual`.

## Pe scurt, față de C++

- Acces: în C++ e impus de compilator; în Python e o convenție (`_`, `__`).
- Constructor: C++ permite mai mulți, după semnătură; Python are un singur `__init__`, iar alternativele se fac cu parametri impliciți sau `@classmethod`.
- Destructor: în C++ se apelează la un moment sigur; în Python momentul nu e garantat, iar resursele se eliberează cu `with`.
- Metode virtuale: în C++ se declară cu `virtual`; în Python toate metodele se comportă așa.
- Supraîncărcarea operatorilor: `operator+` în C++, `__add__` în Python.

:::exemplu
## Verifică-te
1. Ce afișează `print(Elev.numar_elevi)` dacă mai creezi trei obiecte `Elev` după exemplul de mai sus?
2. Adaugă în clasa `Fractie` metoda `__mul__` și verifică `Fractie(2, 3) * Fractie(3, 4)`.
3. De ce `c.__sold` dă eroare, dar `c._Cont__sold` funcționează?

Răspunsuri: 1) 5, pentru că atributul de clasă numără toate obiectele create. 2) `return Fractie(self.a * alta.a, self.b * alta.b)`, iar rezultatul este `1/2`. 3) Din cauza redenumirii (*name mangling*): în interiorul clasei, `__sold` devine `_Cont__sold`.
:::
