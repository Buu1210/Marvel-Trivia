"""Servidor Flask de Marvel Trivia: conecta la página web con la lógica y los datos."""
import json
import os
from random import sample
from flask import Flask, jsonify, render_template, request

from juego.historial import HistorialError, cargar_historial, clasificacion

CARPETA_BASE = os.path.dirname(os.path.abspath(__file__))
RUTA_HISTORIAL = os.path.join(CARPETA_BASE, "data", "historial.json")
RUTA_PREGUNTAS = os.path.join(CARPETA_BASE, "data", "preguntas.json")
MODOS_VALIDOS = ("clasico", "comodines")

app = Flask(__name__)


@app.route("/")
def inicio():
    """Muestra la página principal del juego."""
    return render_template("index.html")


@app.get("/api/clasificacion")
def ver_clasificacion():
    """Devuelve el top 5 del modo pedido, por ejemplo /api/clasificacion?modo=clasico."""
    modo = request.args.get("modo", "clasico")
    if modo not in MODOS_VALIDOS:
        return jsonify({"error": "Modo de juego no válido."}), 400

    try:
        historial = cargar_historial(RUTA_HISTORIAL)
    except HistorialError as error:
        return jsonify({"error": str(error)}), 500

    return jsonify({"modo": modo, "partidas": clasificacion(historial, modo)})

@app.get("/api/preguntas-demo")
def preguntas_demo():
    """TEMPORAL: 10 preguntas al azar para la demo de la interfaz.

    Incluye la respuesta correcta, así que se elimina cuando existan
    las rutas del juego (/api/partida, /api/pregunta, /api/responder).
    """
    try:
        with open(RUTA_PREGUNTAS, encoding="utf-8") as archivo:
            banco = json.load(archivo)
    except (OSError, json.JSONDecodeError):
        return jsonify({"error": "No se pudo cargar el banco de preguntas."}), 500

    distribucion = [("facil", 3), ("intermedia", 3), ("dificil", 3), ("muy_dificil", 1)]
    seleccion = []
    for dificultad, cantidad in distribucion:
        candidatas = [p for p in banco if p["dificultad"] == dificultad]
        seleccion.extend(sample(candidatas, cantidad))
    return jsonify(seleccion)
if __name__ == "__main__":
    app.run(debug=True)