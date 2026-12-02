"""Servidor Flask de Marvel Trivia: conecta la página web con la lógica y los datos."""

import os

from flask import Flask, jsonify, render_template, request

from juego.historial import HistorialError, cargar_historial, clasificacion

CARPETA_BASE = os.path.dirname(os.path.abspath(__file__))
RUTA_HISTORIAL = os.path.join(CARPETA_BASE, "data", "historial.json")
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


if __name__ == "__main__":
    app.run(debug=True)