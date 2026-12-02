---
titlu: Baze de date din Python: Connection, Cursor și comenzile SQL din programă
titlu_seo: SQL din Python cu sqlite3, pentru titularizare
slug: baze-de-date-din-python-sqlite3
ordine: 8
gratuit: nu
capitol: C.6 Baze de date
descriere: Conexiune, cursor, interogări parametrizate, chei externe, vederi și indecși, grupare și join, tranzacții cu puncte de revenire. Ce nu are SQLite și cum explici DCL.
module: XII/clasele-connection-si-cursor-din-python, XII/sql-join-si-subinterogari, XII/sql-dcl-si-tcl-drepturi-si-tranzactii
---

Programa leagă capitolul de baze de date de Python explicit: „metode ale claselor Python principale (de exemplu, Connection, Cursor) pentru operații uzuale cu baze de date”. Exemplele de mai jos folosesc modulul `sqlite3` din biblioteca standard și rulează direct în pagină. Pe parcurs apar și locurile în care SQLite se comportă altfel decât un server de baze de date (MySQL, PostgreSQL, Oracle). Astfel de diferențe pot schimba răspunsul la o întrebare de teorie.

## Conexiune, cursor, comenzi

`sqlite3.connect` întoarce un obiect `Connection`, iar `conn.cursor()` un `Cursor`. Cursorul execută comenzi și parcurge rezultatele. Modificările devin permanente abia după `commit()`.

```python
import sqlite3

conn = sqlite3.connect(":memory:")   # bază de date în memorie; pe disc: "scoala.db"
cur = conn.cursor()
cur.execute("CREATE TABLE elevi (id INTEGER PRIMARY KEY, nume TEXT NOT NULL, clasa TEXT, medie REAL)")
cur.executemany(
    "INSERT INTO elevi (nume, clasa, medie) VALUES (?, ?, ?)",
    [("Ana", "10A", 9.5), ("Radu", "10A", 7.8), ("Ioana", "10B", 9.9), ("Mihai", "10B", None)],
)
cur.execute("INSERT INTO elevi (nume, clasa, medie) VALUES (?, ?, ?)", ("Elena", "10B", 8.4))
print("id-ul generat pentru Elena:", cur.lastrowid)
conn.commit()

cur.execute("SELECT nume, medie FROM elevi WHERE clasa = ? ORDER BY medie DESC", ("10A",))
print(cur.fetchall())
cur.execute("SELECT COUNT(*) FROM elevi")
print(cur.fetchone()[0])
conn.close()
```

- `fetchone()` întoarce un rând (tuplu) sau `None`;
- `fetchall()` întoarce lista rândurilor rămase;
- `fetchmany(k)` întoarce cel mult k rânduri;
- cursorul se poate parcurge și direct cu `for rand in cur`.

## Parametri, nu șiruri lipite

Valorile se transmit prin semne de întrebare (`?`) și un tuplu, nu prin concatenare sau f-string. Altfel, un text introdus de utilizator poate schimba comanda (injecție SQL).

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE utilizatori (nume TEXT, parola TEXT)")
conn.execute("INSERT INTO utilizatori VALUES ('ana', 'secret')")

introdus = "x' OR '1'='1"
periculos = f"SELECT * FROM utilizatori WHERE parola = '{introdus}'"
print(conn.execute(periculos).fetchall())

sigur = "SELECT * FROM utilizatori WHERE parola = ?"
print(conn.execute(sigur, (introdus,)).fetchall())
```

Prima interogare întoarce toți utilizatorii, deși parola introdusă e greșită. A doua tratează textul ca valoare și nu găsește nimic.

## DDL: chei externe, constrângeri, vederi, indecși

:::atentie
## SQLite și cheile externe
SQLite verifică cheile externe **doar** după comanda `PRAGMA foreign_keys = ON`, dată pe fiecare conexiune. Fără ea, poți insera o notă pentru un elev inexistent, fără nicio eroare.
:::

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("PRAGMA foreign_keys = ON")
conn.executescript("""
CREATE TABLE elevi (
    id INTEGER PRIMARY KEY,
    nume TEXT NOT NULL,
    clasa TEXT NOT NULL
);
CREATE TABLE note (
    id INTEGER PRIMARY KEY,
    elev_id INTEGER NOT NULL REFERENCES elevi(id),
    materie TEXT NOT NULL,
    nota INTEGER CHECK (nota BETWEEN 1 AND 10)
);
CREATE INDEX idx_note_elev ON note(elev_id);
CREATE VIEW medii AS
    SELECT e.nume, e.clasa, ROUND(AVG(n.nota), 2) AS medie
    FROM elevi e JOIN note n ON n.elev_id = e.id
    GROUP BY e.id;
""")
conn.executemany("INSERT INTO elevi (nume, clasa) VALUES (?, ?)", [("Ana", "10A"), ("Radu", "10A"), ("Ioana", "10B")])
conn.executemany("INSERT INTO note (elev_id, materie, nota) VALUES (?, ?, ?)",
                 [(1, "info", 10), (1, "mate", 9), (2, "info", 7), (2, "mate", 6), (3, "info", 9)])

for comanda in ["INSERT INTO note (elev_id, materie, nota) VALUES (99, 'info', 8)",
                "INSERT INTO note (elev_id, materie, nota) VALUES (1, 'info', 11)"]:
    try:
        conn.execute(comanda)
    except sqlite3.IntegrityError as e:
        print("respins:", e)

conn.execute("ALTER TABLE elevi ADD COLUMN email TEXT")
print(conn.execute("SELECT * FROM medii ORDER BY medie DESC").fetchall())
```

Programa amintește și **secvențele**. În Oracle și PostgreSQL există `CREATE SEQUENCE`. SQLite nu are secvențe: valorile unice se generează prin coloana `INTEGER PRIMARY KEY` (opțional `AUTOINCREMENT`). La o întrebare de teorie, precizează sistemul de gestiune la care te referi.

## Interogări: funcții scalare, agregate, NULL, grupare, subinterogări

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE elevi (id INTEGER PRIMARY KEY, nume TEXT, clasa TEXT, medie REAL);
INSERT INTO elevi (nume, clasa, medie) VALUES
  ('Ana', '10A', 9.5), ('Radu', '10A', 7.8), ('Ioana', '10B', 9.9),
  ('Mihai', '10B', NULL), ('Elena', '10B', 8.4);
""")

def arata(sql):
    print(conn.execute(sql).fetchall())

arata("SELECT UPPER(nume), LENGTH(nume) FROM elevi WHERE clasa = '10A'")
arata("SELECT COUNT(*), COUNT(medie), ROUND(AVG(medie), 2) FROM elevi")
arata("SELECT nume, COALESCE(medie, 0) FROM elevi WHERE clasa = '10B'")
arata("""SELECT clasa, COUNT(*), MAX(medie) FROM elevi
         GROUP BY clasa HAVING COUNT(*) > 2""")
arata("""SELECT nume FROM elevi
         WHERE medie > (SELECT AVG(medie) FROM elevi) ORDER BY nume""")
```

Rezultatul celei de-a doua interogări e o întrebare clasică: `COUNT(*)` numără toate rândurile (5), `COUNT(medie)` numără doar valorile nenule (4), iar `AVG` ignoră `NULL` și împarte la 4, nu la 5. Condiția `medie = NULL` nu găsește niciodată nimic: se scrie `medie IS NULL`.

## TCL: tranzacții și puncte de revenire

O tranzacție grupează mai multe comenzi care trebuie să reușească împreună. `ROLLBACK` anulează tot ce s-a făcut de la începutul tranzacției. `SAVEPOINT` marchează un punct intermediar la care se poate reveni.

```python
import sqlite3

conn = sqlite3.connect(":memory:", isolation_level=None)  # tranzacții controlate manual
conn.execute("CREATE TABLE conturi (titular TEXT PRIMARY KEY, sold INTEGER CHECK (sold >= 0))")
conn.execute("INSERT INTO conturi VALUES ('Ana', 100), ('Radu', 50)")

def transfer(de_la, catre, suma):
    try:
        conn.execute("BEGIN")
        conn.execute("UPDATE conturi SET sold = sold + ? WHERE titular = ?", (suma, catre))
        conn.execute("UPDATE conturi SET sold = sold - ? WHERE titular = ?", (suma, de_la))
        conn.execute("COMMIT")
    except sqlite3.IntegrityError:
        conn.execute("ROLLBACK")
        print("transfer anulat:", de_la, "->", catre, suma)

transfer("Ana", "Radu", 30)
transfer("Radu", "Ana", 500)
print(conn.execute("SELECT * FROM conturi").fetchall())

conn.execute("BEGIN")
conn.execute("UPDATE conturi SET sold = 0 WHERE titular = 'Ana'")
conn.execute("SAVEPOINT inainte_de_radu")
conn.execute("UPDATE conturi SET sold = 0 WHERE titular = 'Radu'")
conn.execute("ROLLBACK TO inainte_de_radu")
conn.execute("COMMIT")
print(conn.execute("SELECT * FROM conturi").fetchall())
```

Al doilea transfer ar lăsa un sold negativ. Constrângerea `CHECK` îl respinge, iar `ROLLBACK` anulează și creditarea deja făcută. Fără tranzacție, Radu ar fi primit banii fără ca Ana să-i piardă. În ultimul exemplu, revenirea la punctul `inainte_de_radu` anulează doar a doua modificare.

:::tip
## Ce face `with conn:` în Python
`with sqlite3.connect(...) as conn:` face `commit` la ieșirea normală din bloc și `rollback` dacă apare o excepție, dar **nu închide** conexiunea. Pentru închidere apelezi `conn.close()`.
:::

## DCL: drepturi de acces

`GRANT` și `REVOKE` acordă și retrag drepturi utilizatorilor bazei de date. SQLite este o bază de date într-un fișier, fără utilizatori, deci nu are aceste comenzi. Sintaxa se predă pe un sistem client-server, de exemplu:

```sql
GRANT SELECT, INSERT ON scoala.note TO 'profesor'@'localhost';
REVOKE INSERT ON scoala.note FROM 'profesor'@'localhost';
```

Formatul exact al numelui de utilizator diferă de la un sistem la altul. Exemplul de mai sus e scris pentru MySQL.

:::exemplu
## Verifică-te
1. Tabelul `elevi` are 5 rânduri, dintre care unul cu `medie` NULL. Ce întorc `COUNT(*)`, `COUNT(medie)` și `SUM(medie) / COUNT(*)`, comparat cu `AVG(medie)`?
2. De ce interogarea `SELECT * FROM elevi WHERE medie = NULL` nu întoarce niciun rând, deși Mihai nu are medie?
3. Ce se pierde dacă, după un `INSERT` făcut cu conexiunea implicită din Python, închizi programul fără `commit()`?

Răspunsuri: 1) 5, 4, iar `SUM(medie) / COUNT(*)` este mai mic decât `AVG(medie)`, pentru că împarte la 5 în loc de 4. 2) Orice comparație cu `NULL` dă rezultat necunoscut, nu adevărat: se scrie `WHERE medie IS NULL`. 3) Rândul inserat: modificarea nu a fost confirmată, iar la închidere tranzacția deschisă se anulează.
:::
