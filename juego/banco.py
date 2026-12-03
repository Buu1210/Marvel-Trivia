
"""Carga y selección de preguntas para Marvel Trivia."""

import json
import random
from pathlib import Path

from juego.modelos import Pregunta


RUTA_BANCO = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "preguntas.json"
)

DISTRIBUCION = {
    "facil": 3,
    "intermedia": 3,
    "dificil": 3,
    "muy_dificil": 1,
}


def cargar_preguntas():
    """Carga las preguntas del archivo JSON y crea objetos Pregunta."""

    try:
        with open(RUTA_BANCO, "r", encoding="utf-8") as archivo:
            datos = json.load(archivo)

    except FileNotFoundError:
        raise FileNotFoundError(
            f"No se encontró el banco de preguntas: {RUTA_BANCO}"
        )

    if not isinstance(datos, list):
        raise ValueError("El banco de preguntas debe contener una lista.")

    return [Pregunta.desde_dict(dato) for dato in datos]


def seleccionar_preguntas(preguntas=None):
    """Selecciona 10 preguntas según la distribución de dificultad."""

    if preguntas is None:
        preguntas = cargar_preguntas()

    seleccionadas = []

    for dificultad, cantidad in DISTRIBUCION.items():
        disponibles = [
            pregunta
            for pregunta in preguntas
            if pregunta.dificultad == dificultad
        ]

        if len(disponibles) < cantidad:
            raise ValueError(
                f"No hay suficientes preguntas de dificultad {dificultad}."
            )

        seleccionadas.extend(
            random.sample(disponibles, cantidad)
        )

    random.shuffle(seleccionadas)

    return seleccionadas
