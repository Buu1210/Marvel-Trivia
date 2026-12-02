import json
from pathlib import Path
from random import sample

from flask import Flask, render_template

app = Flask(__name__)


@app.get("/")
def inicio():
    ruta = Path(__file__).resolve().parent / "data" / "preguntas.json"

    with ruta.open(encoding="utf-8") as archivo:
        banco = json.load(archivo)

        distribucion = [
        ("facil", 3),
        ("intermedia", 3),
        ("dificil", 3),
        ("muy_dificil", 1),
    ]

    preguntas_demo = []
    for dificultad, cantidad in distribucion:
        candidatas = [p for p in banco if p["dificultad"] == dificultad]
        preguntas_demo.extend(sample(candidatas, cantidad))

    return render_template("index.html", preguntas_demo=preguntas_demo)


if __name__ == "__main__":
    app.run()