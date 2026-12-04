"""Servidor Flask de Marvel Trivia."""

import os

from flask import Flask, jsonify, render_template, request

from juego.historial import (
    HistorialError,
    cargar_historial,
    clasificacion,
    guardar_partida
)
from juego.modelos import Partida, validar_alias
from juego.banco import seleccionar_preguntas


CARPETA_BASE = os.path.dirname(os.path.abspath(__file__))

CARPETA_HISTORIAL = os.getenv(
    "RAILWAY_VOLUME_MOUNT_PATH",
    os.path.join(CARPETA_BASE, "data")
)

RUTA_HISTORIAL = os.path.join(
    CARPETA_HISTORIAL,
    "historial.json"
)

MODOS_VALIDOS = ("clasico", "comodines")   # modos que existen en el historial
MODOS_JUGABLES = ("clasico",)              # modos que ya se pueden jugar

app = Flask(__name__)

# Una partida activa en memoria.
partida_actual = None
modo_actual = None


def serializar_pregunta():
    """Devuelve la pregunta actual sin revelar la respuesta correcta."""

    pregunta = partida_actual.pregunta_actual()

    return {
        "id": pregunta.id,
        "numero_actual": partida_actual.numero_actual,
        "total_preguntas": len(partida_actual.preguntas),
        "dificultad": pregunta.dificultad,
        "enunciado": pregunta.enunciado,
        "opciones": pregunta.opciones,
        "valor": 10
    }


def respuesta_partida():
    """Devuelve el estado general de la partida."""

    return {
        "alias": partida_actual.alias,
        "aciertos": partida_actual.aciertos,
        "errores": partida_actual.errores,
        "puntaje": partida_actual.puntaje,
        "terminada": partida_actual.terminada
    }


@app.route("/")
def inicio():
    """Muestra la página principal."""
    return render_template("index.html")


@app.get("/api/clasificacion")
def ver_clasificacion():
    """Devuelve la clasificación del modo solicitado."""

    modo = request.args.get("modo", "clasico")

    if modo not in MODOS_VALIDOS:
        return jsonify({"error": "Modo de juego no válido."}), 400

    try:
        historial = cargar_historial(RUTA_HISTORIAL)

        return jsonify({
            "modo": modo,
            "partidas": clasificacion(historial, modo)
        }), 200

    except HistorialError as error:
        return jsonify({"error": str(error)}), 500


@app.post("/api/partida")
def iniciar_partida():
    """Valida el alias, selecciona preguntas e inicia una partida."""

    global partida_actual, modo_actual

    datos = request.get_json(silent=True) or {}

    alias = datos.get("alias")
    modo = datos.get("modo", "clasico")

    if modo not in MODOS_JUGABLES:
        return jsonify({"error": "Modo de juego no válido."}), 400

    try:
        alias = validar_alias(alias)
        preguntas = seleccionar_preguntas()

        partida_actual = Partida(alias, preguntas)
        modo_actual = modo

        return jsonify({
            "mensaje": "Partida iniciada correctamente.",
            "modo": modo_actual,
            **respuesta_partida(),
            "pregunta": serializar_pregunta()
        }), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.get("/api/pregunta")
def obtener_pregunta():
    """Devuelve la pregunta actual."""

    if partida_actual is None:
        return jsonify({"error": "No hay una partida activa."}), 400

    try:
        return jsonify(serializar_pregunta()), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/responder")
def responder_pregunta():
    """Evalúa la opción enviada por el jugador."""

    if partida_actual is None:
        return jsonify({"error": "No hay una partida activa."}), 400

    datos = request.get_json(silent=True) or {}
    opcion = datos.get("opcion")

    try:
        resultado = partida_actual.responder(opcion)

        return jsonify({
            **resultado,
            **respuesta_partida()
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/siguiente")
def siguiente_pregunta():
    """Avanza o guarda la partida cuando termina."""

    if partida_actual is None:
        return jsonify({"error": "No hay una partida activa."}), 400

    try:
        # Solo avanzar si la partida todavía no ha terminado.
        if not partida_actual.terminada:
            partida_actual.siguiente()

        # Si terminó, guardar el resultado una sola vez.
        if partida_actual.terminada:

            if not partida_actual.guardada:
                registro = guardar_partida(
                    RUTA_HISTORIAL,
                    partida_actual.alias,
                    modo_actual,
                    partida_actual.aciertos,
                    partida_actual.errores,
                    partida_actual.puntaje
                )

                partida_actual.guardada = True
            else:
                registro = None

            return jsonify({
                "mensaje": "Partida finalizada.",
                "terminada": True,
                "guardada": partida_actual.guardada,
                "resultado": registro,
                **respuesta_partida()
            }), 200

        return jsonify({
            "mensaje": "Siguiente pregunta.",
            "pregunta": serializar_pregunta(),
            **respuesta_partida()
        }), 200

    except HistorialError as error:
        return jsonify({
            "error": str(error),
            "terminada": partida_actual.terminada,
            "guardada": False,
            **respuesta_partida()
        }), 500

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/comodin")
def activar_comodin():
    """Activa una ayuda de la partida."""

    if partida_actual is None:
        return jsonify({"error": "No hay una partida activa."}), 400

    datos = request.get_json(silent=True) or {}
    tipo = datos.get("tipo")

    try:
        resultado = partida_actual.usar_comodin(tipo)

        return jsonify({
            "tipo": tipo,
            **resultado,
            "comodines_disponibles": partida_actual.comodines_disponibles
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


if __name__ == "__main__":
    app.run(debug=True)