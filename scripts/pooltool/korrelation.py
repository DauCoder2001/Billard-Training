"""Laeuft die Schwierigkeit der gemessenen Guete entgegen?

Die Schwierigkeit soll steigen, wenn die Guete faellt - eine negative
Rangkorrelation also. Fuer die Uebungen, bei denen die Nachrechnung den
Punkt vorgegeben bekommt (NICHT_VERGLEICHBAR in nachrechnen.py: Kick,
Bandenball, Karambolage, Kombination, Safe), gilt das nicht: Dort ist das
Finden des Punktes die Faehigkeit, und gemessen wird nur das Ausfuehren.
Genau deshalb bleiben sie aus dem Vergleich der Pruefung heraus.

Dieses Skript rechnet die beiden Zahlen aus dem letzten Bericht nach, damit
sie nicht von Hand weitergetragen werden muessen:

    .\\.venv-pooltool\\Scripts\\python.exe scripts\\pooltool\\korrelation.py

Gerechnet wird Spearman (Raenge statt Werte, Mittelwert bei Bindungen). Die
Guete stammt aus bericht.json und folgt derselben Formel wie dort:
Trefferquote mal Zonenquote mal dem Anteil ohne Abzug.
"""

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import nachrechnen as nr  # noqa: E402


def raenge(werte: list[float]) -> list[float]:
    """Raenge von 1 an, bei Bindungen der Mittelwert der belegten Plaetze."""
    folge = sorted(range(len(werte)), key=lambda i: werte[i])
    raus = [0.0] * len(werte)
    i = 0
    while i < len(folge):
        j = i
        while j + 1 < len(folge) and werte[folge[j + 1]] == werte[folge[i]]:
            j += 1
        mittel = (i + j) / 2 + 1
        for k in range(i, j + 1):
            raus[folge[k]] = mittel
        i = j + 1
    return raus


def pearson(a: list[float], b: list[float]) -> float:
    n = len(a)
    ma, mb = sum(a) / n, sum(b) / n
    zaehler = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    nenner = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
    return zaehler / nenner


def spearman(a: list[float], b: list[float]) -> float:
    return pearson(raenge(a), raenge(b))


def guete_aus_bericht(e: dict) -> float:
    """Dieselbe Formel wie nachrechnen.guete, aus den Zahlen des Berichts.

    Die Zahl der Versuche kommt aus dem Bericht, nicht aus diesem Skript:
    Sie stand hier eine Fassung lang als 250, waehrend der Bericht mit 100
    je Uebung laeuft - der Abzug fuer gefallene Weisse war damit um das
    Zweieinhalbfache zu klein.
    """
    laeufe = e.get("gueltig") or e.get("laeufe")
    if not laeufe:
        raise SystemExit(
            "Der Bericht nennt keine Zahl der Versuche. "
            "nachrechnen.py neu laufen lassen, dann steht sie darin."
        )
    q = e["trefferquote"]
    if e.get("zone"):
        q *= e["zonenquote"]
    if e.get("wertung") == "pocket+breakout" and e.get("clusterquote") is not None:
        # Wo die App beide Haelften wertet, zaehlt auch hier nur, was beide
        # erfuellt - sonst stuende diese Uebung mit der halben Aufgabe in
        # der Rangfolge.
        q *= e["clusterquote"]
    return q * (1 - e["abzug"] / laeufe)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--ordner", type=Path, default=Path(__file__).resolve().parent,
                   help="Wo bericht.json und uebungen.json liegen.")
    p.add_argument("--einzeln", action="store_true",
                   help="Jede Uebung mit ihrer Zahl auflisten.")
    args = p.parse_args()

    bericht = json.loads((args.ordner / "bericht.json").read_text(encoding="utf-8"))
    uebungen = json.loads((args.ordner / "uebungen.json").read_text(encoding="utf-8"))
    art = {u["id"]: u["stossart"] for u in uebungen["uebungen"]}

    felder: dict[str, list[tuple[int, float, str]]] = {
        "Zielen ist die Aufgabe": [],
        "Punkt vorgegeben": [],
    }
    for e in bericht:
        if e.get("fehler"):
            print(f"uebergangen (pooltool verrechnet): {e['name']}")
            continue
        schluessel = ("Punkt vorgegeben"
                      if art.get(e["id"]) in nr.NICHT_VERGLEICHBAR
                      else "Zielen ist die Aufgabe")
        felder[schluessel].append((e["schwierigkeit"], guete_aus_bericht(e), e["name"]))

    for name, feld in felder.items():
        r = spearman([s for s, _, _ in feld], [g for _, g, _ in feld])
        print(f"{name}: n = {len(feld)}, r = {r:+.2f}")
        if args.einzeln:
            for s, g, n in sorted(feld):
                print(f"   {s}/10  {g * 100:>3.0f} %  {n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
