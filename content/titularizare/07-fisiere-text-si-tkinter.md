---
titlu: Fișiere text și interfețe grafice cu tkinter: ce cere programa și unde se greșește
titlu_seo: Fișiere text și tkinter în Python
slug: fisiere-text-si-tkinter
ordine: 7
gratuit: nu
capitol: C.5.A Limbajul Python
descriere: Metodele obiectului fișier (read, readline, readlines, write), modurile de deschidere și codificarea, apoi tkinter: widget-uri, pack, grid, place, evenimente și get.
module: IX/fisiere-text-deschidere-citire-scriere-inchidere, IX/tkinter-fereastra-principala-si-widget-uri-de-baza, IX/tkinter-gestionarea-plasarii-si-a-evenimentelor
---

Ambele teme intră la proba practică. La fișiere, greșelile țin aproape mereu de detalii: caracterul de rând nou rămas la final, modul de deschidere care șterge fișierul, diacriticele. La tkinter, problema e alta: un program care „nu face nimic” pentru că lipsește `mainloop()` sau pentru că s-au amestecat managerii de plasare.

## Deschiderea fișierului: moduri și codificare

`open(nume, mod, encoding=...)` întoarce un obiect de tip `TextIOWrapper`. Modurile uzuale:

- `"r"`: citire (implicit). Dă eroare dacă fișierul nu există;
- `"w"`: scriere. **Golește** fișierul dacă există sau îl creează;
- `"a"`: adăugare la final;
- `"r+"`: citire și scriere, fără golire.

Specifică `encoding="utf-8"` când lucrezi cu text cu diacritice. Fără el, se folosește codificarea implicită a sistemului, care diferă de la un calculator la altul.

```python
with open("elevi.txt", "w", encoding="utf-8") as f:
    f.write("Ana Ionescu 9.50\n")
    f.write("Mihai Pătrașcu 8.75\n")

with open("elevi.txt", "a", encoding="utf-8") as f:
    f.writelines(["Ioana Dinu 10\n", "Radu Șerban 7.25\n"])

with open("elevi.txt", encoding="utf-8") as f:
    print(f.read())
```

`write` primește un singur șir și nu adaugă rând nou. `writelines` primește o listă de șiruri și nici ea nu adaugă `"\n"` între elemente. Cu `with`, fișierul se închide automat, ceea ce echivalează cu apelul lui `close()`.

## Cele trei feluri de a citi

```python
with open("elevi.txt", encoding="utf-8") as f:
    print(repr(f.readline()))      # un rând, cu tot cu "\n"
    print(repr(f.readline().strip()))
    rest = f.readlines()           # rândurile rămase, ca listă
print(rest)

with open("elevi.txt", encoding="utf-8") as f:
    for linie in f:                # parcurgere rând cu rând
        prenume, nume, medie = linie.split()
        print(nume, float(medie))
```

- `read()` întoarce tot conținutul ca un singur șir;
- `readline()` întoarce rândul următor, **inclusiv** `"\n"`, sau `""` la sfârșitul fișierului;
- `readlines()` întoarce lista rândurilor rămase.

Parcurgerea cu `for linie in f` citește rând cu rând, fără să încarce tot fișierul în memorie.

:::atentie
## Capcana rândului nou
`int(f.readline())` funcționează (`int` ignoră spațiile și `"\n"` de la capete), dar comparația `f.readline() == "Ana"` e falsă, pentru că șirul citit este `"Ana\n"`. Folosește `strip()` înainte de comparații și de `split(",")`.
:::

## Numere scrise pe mai multe rânduri

Când enunțul spune doar „fișierul conține numere separate prin spații sau rânduri noi”, cea mai sigură citire este `read().split()`. Ea nu depinde de felul în care sunt așezate numerele pe rânduri.

```python
with open("numere.in", "w") as f:
    f.write("5\n3 8\n  1\n\n9 4\n")

with open("numere.in") as f:
    valori = list(map(int, f.read().split()))
n, v = valori[0], valori[1:]
print(n, v)

with open("numere.out", "w") as g:
    g.write(" ".join(map(str, sorted(v))) + "\n")
    print(max(v), file=g)

with open("numere.out") as g:
    print(g.read())
```

`print(..., file=g)` scrie în fișier exact ce ar fi afișat pe ecran, cu spațiile și rândul nou puse automat.

## tkinter: fereastra și widget-urile

Programele tkinter rulează pe calculatorul tău, cu Python instalat, de exemplu din IDLE. În browser nu pot afișa ferestre, așa că exemplele de mai jos sunt doar de citit.

Structura oricărui program:

1. creezi fereastra principală cu `Tk()`;
2. creezi widget-urile, cu fereastra (sau un `Frame`) ca părinte;
3. le plasezi cu `pack`, `grid` sau `place`;
4. pornești bucla de evenimente cu `mainloop()`. Fără ea, fereastra apare și dispare imediat sau nu apare deloc.

```python
import tkinter as tk

def converteste():
    text = intrare.get()
    try:
        celsius = float(text)
    except ValueError:
        rezultat.config(text="Introdu un număr")
        return
    rezultat.config(text=f"{celsius * 9 / 5 + 32:.1f} °F")

fereastra = tk.Tk()
fereastra.title("Convertor")

cadru = tk.Frame(fereastra, padx=10, pady=10)
cadru.pack()

tk.Label(cadru, text="Grade Celsius:").grid(row=0, column=0, sticky="w")
intrare = tk.Entry(cadru, width=10)
intrare.grid(row=0, column=1)
tk.Button(cadru, text="Convertește", command=converteste).grid(row=1, column=0, columnspan=2, pady=5)
rezultat = tk.Label(cadru, text="")
rezultat.grid(row=2, column=0, columnspan=2)

fereastra.mainloop()
```

- `Entry` e o casetă de text pe un rând. `get()` întoarce textul ca șir, deci conversia o faci tu.
- `command=converteste` primește funcția, **fără paranteze**. Cu `command=converteste()`, funcția s-ar apela o singură dată, la crearea butonului.
- `config(text=...)` schimbă textul unei etichete deja create.

## Managerii de plasare

- `pack()` așază widget-urile unul după altul (implicit de sus în jos); `side="left"` le așază pe orizontală;
- `grid(row=, column=)` le așază într-un tabel. `columnspan` și `sticky` controlează întinderea și alinierea;
- `place(x=, y=)` le așază la coordonate fixe, în pixeli.

:::atentie
## Nu amesteca pack și grid
În același container (fereastră sau `Frame`) folosești **un singur** manager de plasare. Amestecul de `pack` și `grid` în același părinte produce o eroare sau blochează programul. Soluția: un `Frame` pentru fiecare zonă, iar fiecare `Frame` cu managerul lui, ca în exemplul de mai sus (`pack` pentru cadru, `grid` în interiorul lui).
:::

## Text, Canvas și evenimente

`Text` e o casetă pe mai multe rânduri. Poziția se dă ca `"rând.coloană"`, cu rândurile de la 1. `Canvas` este o suprafață de desen. Cu `bind` asociezi o funcție unui eveniment (clic, tastă), iar funcția primește un obiect eveniment cu coordonatele.

```python
import tkinter as tk

fereastra = tk.Tk()
fereastra.title("Desen")

panza = tk.Canvas(fereastra, width=300, height=200, bg="white")
panza.pack()

jurnal = tk.Text(fereastra, height=4, width=40)
jurnal.pack()

def la_clic(eveniment):
    x, y = eveniment.x, eveniment.y
    panza.create_oval(x - 5, y - 5, x + 5, y + 5, fill="orange")
    jurnal.insert("end", f"clic la ({x}, {y})\n")

def sterge():
    panza.delete("all")
    jurnal.delete("1.0", "end")

panza.bind("<Button-1>", la_clic)
tk.Button(fereastra, text="Șterge", command=sterge).pack(pady=5)

fereastra.mainloop()
```

`jurnal.get("1.0", "end")` întoarce tot textul din casetă. Pentru `Entry`, `get()` nu are parametri.

:::tip
## Cum predai tkinter
Pornește de la o fereastră goală și adaugă câte un singur widget, rulând după fiecare pas. Elevii văd imediat efectul fiecărei linii. Lasă evenimentele (`command`, `bind`) la final, după ce plasarea e clară.
:::

:::exemplu
## Verifică-te
1. Ce conține fișierul după `open("a.txt", "w").write("x")` urmat de `open("a.txt", "w").write("y")`?
2. Un fișier are rândurile `3`, `4`, `5`. Ce întoarce `open(...).readlines()`?
3. De ce butonul creat cu `tk.Button(text="OK", command=f())` nu reacționează la clic?

Răspunsuri: 1) doar `y`, pentru că modul `"w"` golește fișierul la fiecare deschidere. 2) `['3\n', '4\n', '5\n']` (ultimul rând fără `\n` dacă fișierul nu se termină cu rând nou). 3) `f()` se apelează la crearea butonului, iar `command` primește rezultatul lui (de obicei `None`), nu funcția.
:::
