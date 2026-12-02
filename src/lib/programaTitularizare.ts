/**
 * Tematica științifică (secțiunea C) și metodica (secțiunea E) din programa
 * de concurs pentru Informatică și TIC — Anexa nr. 49, Monitorul Oficial,
 * Partea I, nr. 972 bis/23.XI.2026.
 *
 * Temele sunt rezumate (nu copiate integral), în ordinea din programă.
 * `practica: true` = tema e marcată cu (*) în programă, adică intră la
 * proba practică. `module` = modulele de pe site (clasa/slug) care o tratează.
 * Nu adăugăm aici nimic din afara programei (calendar, punctaje, structura
 * probei): pentru acestea trimitem la sursa oficială.
 */

export type TemaProgramei = {
  text: string;
  practica?: boolean;
  module?: string[];
  /** Slug-uri de lecții de titularizare care tratează tema. */
  lectii?: string[];
};

export type CapitolProgramei = {
  cod: string;
  titlu: string;
  /** Explicație scurtă când capitolul nu e acoperit pe site. */
  neacoperit?: string;
  teme: TemaProgramei[];
};

export const SURSA_PROGRAMA = "Anexa nr. 49, Monitorul Oficial al României, Partea I, nr. 972 bis/23.XI.2026";

export const CAPITOLE_PROGRAMA: CapitolProgramei[] = [
  {
    cod: "C.1",
    titlu: "Modele de organizare a datelor",
    teme: [
      {
        text: "Modelul liniar — lista (stivă, coadă, acces direct și secvențial, listă de frecvențe, liste înlănțuite simplu, dublu și circulare), șirul de caractere, tuplul",
        practica: true,
        module: [
          "IX/modelul-conceptual-lista-stiva-coada-acces-direct-secvential",
          "XI/liste-inlantuite-concept-si-tipuri",
          "XI/liste-inlantuite-operatii-de-baza-adaugare-eliminare",
          "X/modelul-conceptual-sir-de-caractere",
          "X/modelul-conceptual-tuplu",
        ],
      },
      { text: "Modelul neliniar — mulțimea", practica: true, module: ["X/modelul-conceptual-multime"] },
      { text: "Modelul asociativ — dicționarul", practica: true, module: ["X/modelul-conceptual-dictionar"] },
      {
        text: "Modelul mixt — liste de liste, liste de șiruri de caractere",
        practica: true,
        module: ["X/modelul-conceptual-mixt-liste-de-liste-liste-de-dictionare"],
      },
      {
        text: "Modelul rețea — graful: orientat și neorientat, subgraf, graf parțial, graf transpus; graf complet, bipartit, conex, tare conex, ponderat, hamiltonian, eulerian",
        module: [
          "XI/modelul-conceptual-graf-concepte-de-baza",
          "XI/reprezentarea-grafurilor-matrice-liste-de-adiacenta",
          "XI/tipuri-de-grafuri-complet-conex-ponderat-hamiltonian-eulerian",
        ],
        lectii: ["algoritmi-pe-grafuri"],
      },
      {
        text: "Modelul ierarhic — arborele: cu rădăcină, ordonat, binar, binar de căutare, binar complet, ansamblu (heap)",
        module: [
          "XI/modelul-conceptual-arbore-concepte-de-baza",
          "XI/arbori-binari-si-arbori-binari-de-cautare",
          "XI/heap-ansamblu",
        ],
        lectii: ["arbori-si-heap"],
      },
      { text: "Modelul obiectual — clase și obiecte", module: ["XI/modelul-conceptual-obiectual-clase-obiecte-mostenire"], lectii: ["programare-orientata-pe-obiecte-in-python"] },
    ],
  },
  {
    cod: "C.2",
    titlu: "Principii de elaborare a algoritmilor și a programelor",
    teme: [
      {
        text: "Algoritm, programare structurată, structuri fundamentale, paradigme de programare",
        module: ["IX/ce-este-un-algoritm-etapele-elaborarii-unui-program", "XI/paradigme-de-programare"],
      },
      {
        text: "Principii de elaborare a unui program: gândire computațională, etapele elaborării, reprezentarea algoritmilor, criterii de elaborare a testelor, eficiența algoritmilor",
        practica: true,
        module: [
          "IX/ce-este-un-algoritm-etapele-elaborarii-unui-program",
          "IX/reprezentarea-algoritmilor-scheme-logice-pseudocod-cod",
          "IX/eficienta-unui-algoritm-notiuni-de-baza",
        ],
      },
      { text: "Modalități de bază de comunicare cu programul (citirea și afișarea datelor)", practica: true, lectii: ["din-cpp-in-python"] },
    ],
  },
  {
    cod: "C.3",
    titlu: "Algoritmi specializați pe clase de probleme",
    teme: [
      {
        text: "Algoritmi de bază pentru prelucrarea seriilor de valori",
        practica: true,
        module: ["IX/functii-predefinite-pentru-calcule-si-pentru-colectii", "IX/clasa-list-operatori-de-baza"],
        lectii: ["probleme-de-tip-subiect-cu-barem"],
      },
      {
        text: "Date numerice: cifrele unui număr, divizibilitate, algoritmul lui Euclid, ciurul lui Eratostene, baze de numerație, exponențiere rapidă",
        practica: true,
        module: [
          "IX/prelucrarea-cifrelor-unui-numar",
          "IX/divizori-multipli-algoritmul-lui-euclid",
          "IX/conversia-numerelor-intre-baze-de-numeratie",
          "IX/ciurul-lui-eratostene-si-exponentiere-rapida",
        ],
      },
      { text: "Generarea sistematică a elementelor unei liste", practica: true, module: ["IX/generarea-sistematica-a-secventelor-de-valori"] },
      {
        text: "Sortare: selecția minimului, lista de frecvențe, metoda bulelor, interclasare, sortare rapidă",
        practica: true,
        module: [
          "IX/sortare-selectia-minimului",
          "IX/sortare-metoda-bulelor-si-lista-de-frecvente",
          "X/sortare-prin-interclasare-si-sortare-rapida-quicksort",
        ],
      },
      {
        text: "Liste sortate: căutarea binară, interclasarea",
        practica: true,
        module: ["X/cautarea-binara", "X/interclasarea-a-doua-liste-ordonate"],
        lectii: ["proiectul-de-lectie-la-informatica"],
      },
      {
        text: "Criptare și verificarea integrității datelor: substituție monoalfabetică, cifrul lui Cezar, cifrul Vigenère, algoritmul lui Fletcher",
        module: [
          "X/criptare-simpla-substitutie-si-cifrul-lui-cezar",
          "X/cifrul-vigenere",
          "X/suma-de-control-algoritmul-lui-fletcher",
        ],
        lectii: ["probleme-de-tip-subiect-cu-barem"],
      },
      { text: "Algoritmi de umplere (Flood Fill)", module: ["X/algoritmi-de-umplere-flood-fill"], lectii: ["probleme-de-tip-subiect-cu-barem"] },
      {
        text: "Grafuri: parcurgere în lățime (BFS) și în adâncime (DFS), Roy-Warshall, Dijkstra, Roy-Floyd, Prim, Kruskal",
        module: [
          "XI/parcurgerea-grafurilor-bfs",
          "XI/parcurgerea-grafurilor-dfs",
          "XI/matricea-drumurilor-algoritmul-roy-warshall",
          "XI/drumuri-de-cost-minim-algoritmul-lui-dijkstra",
          "XI/drumuri-de-cost-minim-algoritmul-roy-floyd",
          "XI/arbore-de-acoperire-minim-algoritmul-lui-prim",
          "XI/arbore-de-acoperire-minim-algoritmul-lui-kruskal",
        ],
        lectii: ["algoritmi-pe-grafuri"],
      },
      {
        text: "Arbori binari: parcurgere în preordine, inordine și postordine; arbori binari de căutare; ansamblu (heap)",
        module: [
          "XI/parcurgerea-arborilor-preordine-inordine-postordine",
          "XI/cautare-si-inserare-intr-un-arbore-binar-de-cautare",
          "XI/heap-ansamblu",
        ],
        lectii: ["arbori-si-heap"],
      },
    ],
  },
  {
    cod: "C.4",
    titlu: "Metode de programare",
    teme: [
      { text: "Divide et impera", module: ["X/metoda-divide-et-impera"], lectii: ["cum-recunosti-metoda-de-programare"] },
      { text: "Greedy", module: ["X/metoda-greedy"], lectii: ["cum-recunosti-metoda-de-programare"] },
      {
        text: "Backtracking",
        module: [
          "XI/backtracking-principiu-si-conditii",
          "XI/backtracking-probleme-clasice-permutari-regine",
          "XI/backtracking-generalizat",
        ],
        lectii: ["cum-recunosti-metoda-de-programare"],
      },
      { text: "Programare dinamică", module: ["XI/programare-dinamica"], lectii: ["cum-recunosti-metoda-de-programare", "probleme-de-tip-subiect-cu-barem"] },
    ],
  },
  {
    cod: "C.5.A",
    titlu: "Limbajul Python",
    teme: [
      {
        text: "Sintaxa și elementele de bază: identificatori, constante, tipuri scalare, variabile, operatori, expresii, citirea și scrierea datelor, instrucțiuni",
        practica: true,
        lectii: ["capcanele-limbajului-python", "din-cpp-in-python"],
      },
      {
        text: "Subprograme și subprograme recursive",
        practica: true,
        module: [
          "IX/subprograme-functii-definire-si-apel",
          "IX/variabile-locale-si-globale-transmiterea-prin-parametri",
          "X/subprograme-recursive",
        ],
        lectii: ["capcanele-limbajului-python"],
      },
      {
        text: "Clasa list: operatori și metode (căutare, numărare, ștergere, inserare, adăugare, copiere, sortare)",
        practica: true,
        module: ["IX/clasa-list-operatori-de-baza", "IX/clasa-list-metode-cautare-inserare-stergere-sortare"],
        lectii: ["capcanele-limbajului-python"],
      },
      { text: "Clasa set: reuniune, intersecție, diferență, incluziune, metode uzuale", practica: true, module: ["X/clasa-set-operatori-si-metode"] },
      {
        text: "Clasa str: operatori, acces la caractere și subșiruri, comparare lexicografică, căutare, înlocuire, separare",
        practica: true,
        module: [
          "X/clasa-str-indexare-slicing-concatenare-comparare",
          "X/clasa-str-metode-de-cautare-inlocuire-separare",
        ],
      },
      { text: "Clasa dict: acces la date, operații și metode", practica: true, module: ["X/clasa-dict-acces-si-metode-uzuale"] },
      { text: "Clasa tuple: acces, concatenare, multiplicare, numărare, căutare", practica: true, module: ["X/clasa-tuple-operatori-si-metode"] },
      { text: "Elemente de limbaj pentru date organizate în modele mixte", practica: true, module: ["X/elemente-de-limbaj-pentru-modele-mixte"] },
      {
        text: "Fișiere text: deschidere, citire, scriere, închidere (clasa TextIOWrapper)",
        practica: true,
        module: ["IX/fisiere-text-deschidere-citire-scriere-inchidere"],
        lectii: ["fisiere-text-si-tkinter"],
      },
      {
        text: "Biblioteca tkinter: ferestre, butoane, etichete, casete text (Tk, Label, Button, Entry, Text, Frame, Canvas), plasare cu pack, grid, place",
        practica: true,
        module: [
          "IX/tkinter-fereastra-principala-si-widget-uri-de-baza",
          "IX/tkinter-gestionarea-plasarii-si-a-evenimentelor",
        ],
        lectii: ["fisiere-text-si-tkinter"],
      },
      {
        text: "Programare orientată pe obiecte: clasă, membri, obiecte, niveluri de acces, constructor, destructor, clasă derivată",
        module: [
          "IX/introducere-in-programarea-orientata-pe-obiecte",
          "XI/poo-in-python-sintaxa-class-si-constructorul",
          "XI/poo-in-python-niveluri-de-acces-si-clase-derivate",
        ],
        lectii: ["programare-orientata-pe-obiecte-in-python"],
      },
    ],
  },
  {
    cod: "C.5.B",
    titlu: "Limbajul C++",
    neacoperit: "Site-ul predă Python. Dacă vii din C++, lecția „Din C++ în Python” face legătura între cele două limbaje.",
    teme: [
      { text: "Sintaxă, subprograme, tablouri, clasa string, structuri, fișiere text, programare orientată pe obiecte, pointeri", lectii: ["din-cpp-in-python"] },
    ],
  },
  {
    cod: "C.6",
    titlu: "Baze de date",
    teme: [
      {
        text: "Modelul entitate-relație: entități, atribute, identificatori, relații și cardinalitate",
        module: [
          "XII/modelul-entitate-relatie-entitati-si-atribute",
          "XII/modelul-entitate-relatie-relatii-si-cardinalitate",
          "XII/diagrama-erd-si-maparea-la-modelul-fizic",
        ],
      },
      { text: "Forme normale", module: ["XII/forme-normale-fn1-fn2-fn3"] },
      { text: "Modelul fizic: tabele, chei primare și externe, constrângeri de integritate", module: ["XII/chei-primare-chei-externe-constrangeri-de-integritate"] },
      {
        text: "SQL: interogări, funcții scalare și agregate, grupare, join, subinterogări",
        module: [
          "XII/sql-interogari-select-proiectie-ordonare",
          "XII/sql-functii-agregate-si-grupare",
          "XII/sql-join-si-subinterogari",
        ],
        lectii: ["baze-de-date-din-python-sqlite3"],
      },
      {
        text: "SQL: comenzi DML, DDL (inclusiv secvențe, indecși, vederi), DCL și TCL",
        module: [
          "XII/sql-dml-inserare-actualizare-stergere",
          "XII/sql-ddl-creare-si-modificare-a-structurii",
          "XII/sql-dcl-si-tcl-drepturi-si-tranzactii",
        ],
        lectii: ["baze-de-date-din-python-sqlite3"],
      },
      { text: "Clasele Python Connection și Cursor: conectare, executarea comenzilor, închiderea conexiunii", module: ["XII/clasele-connection-si-cursor-din-python"], lectii: ["baze-de-date-din-python-sqlite3"] },
    ],
  },
  {
    cod: "C.7",
    titlu: "Învățare automată",
    teme: [
      {
        text: "Organizarea și transformarea datelor: atribute, etichete, model, antrenare, testare, predicție; normalizare, scalare, codificare, valori lipsă",
        module: [
          "XII/modele-de-date-pentru-invatarea-automata",
          "XII/pregatirea-datelor-normalizare-valori-lipsa",
        ],
      },
      {
        text: "Algoritmi: K-means, regresie liniară, KNN, arbore de decizie, perceptron și rețele neuronale",
        module: [
          "XII/invatare-nesupervizata-k-means",
          "XII/invatare-supervizata-regresie-liniara",
          "XII/invatare-supervizata-knn-si-arbore-de-decizie",
          "XII/introducere-in-retele-neuronale",
        ],
      },
      {
        text: "Biblioteci Python: Matplotlib, Pandas, Scikit-learn, NumPy",
        module: [
          "XII/biblioteca-matplotlib-vizualizarea-datelor",
          "XII/biblioteca-pandas-dataframe-si-statistici-descriptive",
          "XII/biblioteca-scikit-learn-antrenare-predictie-evaluare",
          "XII/biblioteca-numpy-operatii-cu-matrici",
        ],
      },
    ],
  },
  {
    cod: "C.8–C.10",
    titlu: "Societate digitală, conținuturi digitale, sisteme de calcul",
    neacoperit:
      "Temele de TIC (comunicare digitală, securitate, inteligență artificială, birotică, multimedia, pagini web, hardware, rețele) nu sunt tratate pe site. Atenție: o parte dintre ele sunt marcate cu (*) și intră la proba practică.",
    teme: [],
  },
  {
    cod: "E",
    titlu: "Metodica predării disciplinelor informatice",
    teme: [
      { text: "Proiectarea activității didactice: curriculum național, competențe, standarde de evaluare, planificare, proiect de lecție", lectii: ["proiectul-de-lectie-la-informatica"] },
      { text: "Strategii didactice: tipuri de lecții, metode, forme de organizare, mijloace de învățământ", lectii: ["proiectul-de-lectie-la-informatica"] },
      {
        text: "Evaluarea: metode și instrumente, itemi (proiectare, avantaje, limite), notare și erori de evaluare",
        lectii: ["itemi-de-evaluare-la-informatica"],
      },
    ],
  },
];

/** Cărțile cu Python din bibliografia oficială (secțiunea D). */
export const BIBLIOGRAFIE_PYTHON = [
  "Dierbach, C., Introduction to Computer Science Using Python: A Computational Problem-Solving Focus, John Wiley & Sons, 2013",
  "Slatkin, B., Effective Python: 125 Specific Ways to Write Better Python, Pearson Education, 2025",
  "Tudor, V., Curs de programare în Python 3, vol. 1, Fundamente pentru începători, Ed. L&S Info-mat, 2022",
  "Tudor, V., Curs de programare în Python 3, vol. 2, Structuri de date și algoritmi, Ed. L&S Info-mat, 2022",
];
