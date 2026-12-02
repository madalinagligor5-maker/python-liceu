---
titlu: Divide et impera, Greedy, Backtracking, Programare dinamică: cum recunoști metoda
titlu_seo: Cum alegi metoda de programare
slug: cum-recunosti-metoda-de-programare
ordine: 5
gratuit: nu
capitol: C.4 Metode de programare
descriere: Aceeași familie de probleme rezolvată cu fiecare metodă: când greedy greșește, de ce programarea dinamică evită recalculările și cum recunoști metoda din enunț.
module: X/metoda-divide-et-impera, X/metoda-greedy, XI/backtracking-principiu-si-conditii, XI/programare-dinamica
---

Fiecare metodă de programare are un șablon pe care îl recunoști ușor când e predat separat. La un subiect însă nu scrie „rezolvați prin programare dinamică”: trebuie să recunoști singur metoda din enunț și să justifici alegerea. Lecția pune metodele față în față pe aceleași probleme. Așa se vede ce garantează fiecare și unde cedează.

## Divide et impera: subprobleme independente

Problema se împarte în subprobleme **de același tip și independente**, care se rezolvă separat, iar rezultatele se combină. Exemple clasice: sortarea prin interclasare, căutarea binară, exponențierea rapidă.

```python
def putere(a, n):
    if n == 0:
        return 1
    jumatate = putere(a, n // 2)
    if n % 2 == 0:
        return jumatate * jumatate
    return jumatate * jumatate * a

def maxim(v, st, dr):
    if st == dr:
        return v[st]
    m = (st + dr) // 2
    return max(maxim(v, st, m), maxim(v, m + 1, dr))

print(putere(3, 13), 3 ** 13)
print(maxim([4, 17, 2, 9, 11], 0, 4))
```

`putere` face O(log n) înmulțiri, pentru că apelul pentru `n // 2` se face o singură dată și rezultatul se refolosește. Dacă scrii `putere(a, n // 2) * putere(a, n // 2)`, revii la O(n) înmulțiri, deși codul arată tot „divide et impera”.

## Când subproblemele se repetă: de la recursivitate la programare dinamică

Șirul lui Fibonacci, scris direct după definiție, rezolvă aceleași subprobleme de foarte multe ori. Numărul de apeluri crește exponențial.

```python
apeluri = 0

def fib(n):
    global apeluri
    apeluri += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(25), "apeluri:", apeluri)

def fib_pd(n):
    f = [0, 1] + [0] * (n - 1)
    for i in range(2, n + 1):
        f[i] = f[i - 1] + f[i - 2]
    return f[n]

print(fib_pd(25))
```

Aici se vede diferența de fond dintre metode. La divide et impera, subproblemele sunt **independente**. La programarea dinamică, ele se **suprapun**, iar fiecare se rezolvă o singură dată și rezultatul se păstrează într-un tabel.

## Greedy: o alegere locală, fără întoarcere

Greedy construiește soluția pas cu pas, alegând de fiecare dată varianta care pare cea mai bună în acel moment, fără să revină asupra ei. Când funcționează, este cea mai rapidă metodă. Funcționează însă **doar dacă se poate demonstra** că alegerea locală duce la optimul global.

Exemplu corect: din mai multe spectacole, fiecare cu ora de început și de sfârșit, alegi un număr maxim de spectacole care nu se suprapun. Le sortezi după ora de sfârșit și îl iei mereu pe primul compatibil.

```python
spectacole = [(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 14), (12, 16)]
alese = []
sfarsit = -1
for inceput, final in sorted(spectacole, key=lambda s: s[1]):
    if inceput >= sfarsit:
        alese.append((inceput, final))
        sfarsit = final
print(len(alese), alese)
```

Contraexemplu: plata unei sume cu număr minim de monede. Cu monedele 1, 3 și 4, greedy alege mereu cea mai mare monedă care încape.

```python
def rest_greedy(suma, monede):
    folosite = []
    for m in sorted(monede, reverse=True):
        while suma >= m:
            suma -= m
            folosite.append(m)
    return folosite

print(rest_greedy(6, [1, 3, 4]))
```

Greedy dă 4 + 1 + 1 (trei monede), dar 3 + 3 folosește doar două. Pentru unele sisteme de monede (de exemplu 1, 5, 10, 50) greedy este optim, pentru altele nu. De aceea „greedy” nu se justifică prin faptul că a mers pe exemplu.

## Programare dinamică: optimul cu subprobleme suprapuse

Problema monedelor are **substructură optimă**: o plată optimă pentru suma `s` care folosește moneda `m` conține o plată optimă pentru `s − m`. În plus, subproblemele se repetă. Calculăm `minim[s]` pentru toate sumele de la 0 la S și reconstituim soluția.

```python
INF = float("inf")

def rest_pd(suma, monede):
    minim = [0] + [INF] * suma
    ultima = [0] * (suma + 1)
    for s in range(1, suma + 1):
        for m in monede:
            if m <= s and minim[s - m] + 1 < minim[s]:
                minim[s] = minim[s - m] + 1
                ultima[s] = m
    if minim[suma] == INF:
        return None
    folosite = []
    while suma > 0:
        folosite.append(ultima[suma])
        suma -= ultima[suma]
    return folosite

print(rest_pd(6, [1, 3, 4]))
print(rest_pd(7, [2, 4]))
```

Complexitatea este O(S · k), pentru S suma și k numărul de monede. Al doilea apel arată și cazul fără soluție: 7 nu se poate plăti cu monede pare.

## Backtracking: toate soluțiile

Când enunțul cere **toate** soluțiile (sau soluțiile care respectă condiții greu de exprimat altfel), construiești soluția element cu element și te întorci când o condiție de continuare nu mai e îndeplinită. Pentru aceeași problemă a monedelor, backtracking afișează toate modurile de plată:

```python
def toate_platile(suma, monede):
    solutii = []
    curenta = []

    def bkt(rest, de_la):
        if rest == 0:
            solutii.append(list(curenta))
            return
        for i in range(de_la, len(monede)):
            if monede[i] <= rest:  # condiția de continuare
                curenta.append(monede[i])
                bkt(rest - monede[i], i)  # i, nu i + 1: moneda se poate repeta
                curenta.pop()

    bkt(suma, 0)
    return solutii

for s in toate_platile(6, [1, 3, 4]):
    print(s)
```

Pornirea de la indicele `de_la` evită permutările aceleiași plăți (1+1+4 și 4+1+1). Numărul soluțiilor poate crește exponențial. De aceea backtracking-ul nu e alegerea potrivită când se cere doar optimul și există o soluție de programare dinamică.

## Cum recunoști metoda din enunț

- **„Afișați toate…”, „generați…”, „în câte moduri…” cu soluțiile listate:** backtracking.
- **„Numărul minim / maxim”, „costul optim”**: programare dinamică, dacă subproblemele se suprapun. Greedy, doar dacă poți demonstra alegerea locală.
- **„În câte moduri…”, fără listarea lor:** de obicei programare dinamică, care numără fără să genereze.
- **Problema se înjumătățește și părțile nu se ating:** divide et impera.

:::atentie
## Ce se punctează la o justificare
La o cerință de tipul „justificați alegerea metodei” nu ajunge numele metodei. Pentru greedy, arată de ce alegerea locală nu strică optimul (sau dă un contraexemplu, dacă greedy nu e corect). Pentru programarea dinamică, numește subproblema, relația de recurență și ordinea de calcul. Pentru backtracking, precizează condiția de continuare și condiția de soluție.
:::

:::exemplu
## Verifică-te
1. Pentru monedele 1, 5, 10, 50, este greedy optim la orice sumă? Verifică pe sumele de la 1 la 200 comparând `rest_greedy` cu `rest_pd`.
2. Ce metodă folosești ca să afli **în câte moduri** se poate plăti suma 100 cu monedele 1, 5, 10, 50, fără să le afișezi?
3. De ce căutarea binară este divide et impera, deși se rezolvă o singură subproblemă?

Răspunsuri: 1) Da: comparația nu găsește nicio sumă cu rezultate diferite. 2) Programare dinamică: `moduri[s] += moduri[s − m]`, parcurgând monedele în bucla exterioară, ca să nu numeri aceeași plată de mai multe ori. 3) Problema se reduce la o subproblemă de același tip, de dimensiune înjumătățită, iar cealaltă jumătate e eliminată. Rezultatul subproblemei este chiar rezultatul problemei.
:::
