/* eslint-disable */
/**
 * Web Worker care rulează codul Python al elevului (Pyodide), separat de firul
 * principal al paginii. Motivul: o buclă infinită rulată pe firul principal
 * îngheață complet pagina (butoanele, derularea, chiar și un setTimeout de
 * protecție nu se mai execută). Aici, pagina rămâne responsivă, iar firul
 * principal poate opri execuția oricând, terminând worker-ul.
 *
 * Protocol (postMessage):
 *   pagină -> worker: { tip: "ruleaza", id, cod, intrare }
 *   worker -> pagină: { tip: "gata-incarcare" } | { tip: "eroare-incarcare", mesaj }
 *                     { tip: "start", id } | { tip: "stdout"|"stderr", id, text }
 *                     { tip: "incarc-pachete", id, pachete } (înainte de "start", doar la prima folosire)
 *                     { tip: "imagine", id, png } (grafice matplotlib, PNG în base64, după rulare)
 *                     { tip: "final", id, ok, eroare?, trunchiat }
 */

var LIMITA_OUTPUT = 20000; // caractere; peste limită, restul ieșirii e ignorat
var LIMITA_GRAFICE = 6;
var LIMITA_DESCARCARE_MS = 180000; // descărcarea bibliotecilor (prima dată, ~100 MB pentru toate) // câte figuri matplotlib se trimit, cel mult, la o rulare
var pyodidePromise = null;
var pacheteIncarcate = {};
var graficePregatite = false;

/** Modulul importat -> pachetul Pyodide care îl conține. */
var PACHETE = {
  numpy: "numpy",
  pandas: "pandas",
  sklearn: "scikit-learn",
  matplotlib: "matplotlib",
  scipy: "scipy",
  sqlite3: "sqlite3",
};

function pacheteNecesare(cod) {
  var gasite = [];
  var re = /^[ \t]*(?:import|from)[ \t]+([A-Za-z_][A-Za-z0-9_]*)/gm;
  var m;
  while ((m = re.exec(cod))) {
    var pachet = PACHETE[m[1]];
    if (pachet && gasite.indexOf(pachet) === -1) gasite.push(pachet);
  }
  // `import numpy as np, pandas as pd` pe un singur rând
  var multiple = cod.match(/^[ \t]*import[ \t]+[^\n]*,[^\n]*$/gm) || [];
  multiple.forEach(function (linie) {
    linie
      .replace(/^[ \t]*import[ \t]+/, "")
      .split(",")
      .forEach(function (parte) {
        var nume = parte.trim().split(/[ .]/)[0];
        var pachet = PACHETE[nume];
        if (pachet && gasite.indexOf(pachet) === -1) gasite.push(pachet);
      });
  });
  return gasite;
}

/** Trimite figurile matplotlib deschise ca PNG (base64) și le închide. */
function trimiteGrafice(py, id) {
  if (!graficePregatite) return;
  try {
    var imagini = py.runPython(
      [
        "import io as _io, base64 as _b64",
        "import matplotlib.pyplot as _plt",
        "_rez = []",
        "for _n in _plt.get_fignums()[:" + LIMITA_GRAFICE + "]:",
        "    _buf = _io.BytesIO()",
        "    _plt.figure(_n).savefig(_buf, format='png', dpi=100, bbox_inches='tight')",
        "    _rez.append(_b64.b64encode(_buf.getvalue()).decode())",
        "_plt.close('all')",
        "_rez",
      ].join("\n")
    );
    var lista = imagini.toJs();
    imagini.destroy();
    lista.forEach(function (png) {
      self.postMessage({ tip: "imagine", id: id, png: png });
    });
  } catch (_) {}
}

function incarca() {
  if (!pyodidePromise) {
    pyodidePromise = (async function () {
      importScripts("/pyodide/pyodide.js");
      var py = await self.loadPyodide({ indexURL: "/pyodide/" });
      return py;
    })();
  }
  return pyodidePromise;
}

/** Păstrează din traceback doar cadrele din codul elevului ("<exec>"). */
function curataTraceback(mesaj) {
  var linii = String(mesaj || "").split("\n");
  var start = -1;
  for (var i = 0; i < linii.length; i++) {
    if (linii[i].indexOf('File "<exec>"') !== -1) {
      start = i;
      break;
    }
  }
  var utile = start === -1 ? linii : linii.slice(start);
  // Eliminăm cadrele interne Pyodide care pot apărea după cele ale elevului.
  var rezultat = [];
  var sari = false;
  for (var j = 0; j < utile.length; j++) {
    var l = utile[j];
    if (/^\s*File "\/lib\//.test(l)) {
      sari = true;
      continue;
    }
    if (sari && /^\s{4,}/.test(l)) continue;
    sari = false;
    rezultat.push(l);
  }
  return rezultat.join("\n").trim();
}

function extrageLinie(text) {
  var gasite = String(text).match(/File "<exec>", line (\d+)/g);
  if (!gasite || !gasite.length) return null;
  var ultima = gasite[gasite.length - 1].match(/line (\d+)/);
  return ultima ? Number(ultima[1]) : null;
}

function extrageTip(text) {
  var linii = String(text).trim().split("\n");
  var ultima = linii[linii.length - 1] || "";
  var m = ultima.match(/^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception|Interrupt|Exit))\b:?\s*(.*)$/);
  return m ? { tip: m[1], detaliu: m[2] || "" } : { tip: "Eroare", detaliu: ultima };
}

self.onmessage = async function (e) {
  var msg = e.data || {};
  if (msg.tip === "preincarca") {
    try {
      await incarca();
      self.postMessage({ tip: "gata-incarcare" });
    } catch (err) {
      self.postMessage({ tip: "eroare-incarcare", mesaj: String((err && err.message) || err) });
    }
    return;
  }
  if (msg.tip !== "ruleaza") return;

  var id = msg.id;
  var py;
  try {
    py = await incarca();
    self.postMessage({ tip: "gata-incarcare" });
  } catch (err) {
    pyodidePromise = null;
    self.postMessage({ tip: "eroare-incarcare", mesaj: String((err && err.message) || err) });
    return;
  }

  var scrise = 0;
  var trunchiat = false;
  function emite(tipFlux) {
    return function (text) {
      if (trunchiat) return;
      var t = text + "\n";
      if (scrise + t.length > LIMITA_OUTPUT) {
        trunchiat = true;
        t = t.slice(0, Math.max(0, LIMITA_OUTPUT - scrise));
      }
      scrise += t.length;
      if (t) self.postMessage({ tip: tipFlux, id: id, text: t });
    };
  }

  var liniiIntrare = String(msg.intrare || "")
    .replace(/\r/g, "")
    .split("\n");
  // Un rând gol final (de la Enter) nu e o intrare în plus.
  if (liniiIntrare.length && liniiIntrare[liniiIntrare.length - 1] === "") liniiIntrare.pop();
  var indexIntrare = 0;

  py.setStdout({ batched: emite("stdout") });
  py.setStderr({ batched: emite("stderr") });
  py.setStdin({
    stdin: function () {
      if (indexIntrare < liniiIntrare.length) return liniiIntrare[indexIntrare++];
      return null; // EOF -> input() aruncă EOFError, explicat elevului mai jos
    },
  });

  // Pachetele din afara nucleului Pyodide se încarcă doar când codul le
  // importă, o singură dată pe worker. sqlite3 e găzduit pe site
  // (public/pyodide/); bibliotecile mari (numpy, pandas, scikit-learn,
  // matplotlib, scipy) vin de pe CDN-ul oficial Pyodide: în
  // public/pyodide/pyodide-lock.json, file_name-ul lor e adresa completă de
  // pe cdn.jsdelivr.net, iar Pyodide verifică sha256 la descărcare.
  var deIncarcat = pacheteNecesare(String(msg.cod || "")).filter(function (p) {
    return !pacheteIncarcate[p];
  });
  if (deIncarcat.length) {
    self.postMessage({ tip: "incarc-pachete", id: id, pachete: deIncarcat });
    try {
      // loadPackage nu aruncă mereu la un eșec de descărcare (doar raportează
      // prin errorCallback), iar o conexiune blocată l-ar lăsa agățat: limităm
      // timpul și verificăm explicit ce s-a încărcat.
      var mesajEsec = "";
      var cronometruDescarcare;
      await Promise.race([
        py.loadPackage(deIncarcat, {
          messageCallback: function () {},
          errorCallback: function (m) {
            mesajEsec = mesajEsec || String(m);
          },
        }),
        new Promise(function (_, respinge) {
          cronometruDescarcare = setTimeout(function () {
            respinge(new Error("descărcarea a durat prea mult"));
          }, LIMITA_DESCARCARE_MS);
        }),
      ]).finally(function () {
        clearTimeout(cronometruDescarcare);
      });
      var lipsa = deIncarcat.filter(function (p) {
        return !(p in py.loadedPackages);
      });
      if (lipsa.length) throw new Error(mesajEsec || "nu s-au încărcat: " + lipsa.join(", "));
      deIncarcat.forEach(function (p) {
        pacheteIncarcate[p] = true;
      });
      if (deIncarcat.indexOf("pandas") !== -1) {
        // pandas 2.2 anunță la import că va cere pyarrow; pentru elevi e doar zgomot.
        py.runPython("import warnings\nwarnings.filterwarnings('ignore', message='(?s).*Pyarrow will become a required dependency')");
      }
    } catch (err) {
      self.postMessage({
        tip: "eroare-incarcare",
        mesaj: "Nu am putut încărca bibliotecile " + deIncarcat.join(", ") + ": " + String((err && err.message) || err),
      });
      return;
    }
  }
  var cuGrafice = deIncarcat.indexOf("matplotlib") !== -1 || pacheteIncarcate.matplotlib;
  if (cuGrafice && !graficePregatite) {
    // Worker-ul nu are DOM: desenăm cu backend-ul Agg și trimitem imaginile.
    // plt.show() devine o operație fără efect (altfel ar afișa un avertisment).
    py.runPython(
      "import os\nos.environ['MPLBACKEND'] = 'AGG'\nimport matplotlib\nmatplotlib.use('AGG')\nimport matplotlib.pyplot as _plt\n_plt.show = lambda *a, **k: None"
    );
    graficePregatite = true;
  }

  // Spațiu de nume nou la fiecare rulare: variabilele unui exercițiu anterior
  // nu mai pot face „să treacă" un cod greșit.

  var spatiu = py.globals.get("dict")();
  // Ca la `python fisier.py`: altfel `if __name__ == "__main__":` nu rulează.
  spatiu.set("__name__", "__main__");
  self.postMessage({ tip: "start", id: id });
  try {
    await py.runPythonAsync(String(msg.cod || ""), { globals: spatiu });
    trimiteGrafice(py, id);
    self.postMessage({ tip: "final", id: id, ok: true, trunchiat: trunchiat });
  } catch (err) {
    trimiteGrafice(py, id);
    var brut = String((err && err.message) || err);
    var tb = curataTraceback(brut);
    var tip = extrageTip(tb);
    self.postMessage({
      tip: "final",
      id: id,
      ok: false,
      trunchiat: trunchiat,
      eroare: { tip: tip.tip, detaliu: tip.detaliu, linie: extrageLinie(brut), traceback: tb },
    });
  } finally {
    try {
      spatiu.destroy();
    } catch (_) {}
  }
};
