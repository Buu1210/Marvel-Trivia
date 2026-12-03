
import json
from pathlib import Path

import pytest

from juego.modelos import Pregunta, validar_alias


def test_alias_valido_quita_espacios():
    assert validar_alias("  Luna  ") == "Luna"


@pytest.mark.parametrize("texto", ["", "     "])
def test_alias_vacio_o_solo_espacios_es_invalido(texto):
    with pytest.raises(ValueError):
        validar_alias(texto)


def test_alias_de_un_caracter_es_invalido():
    with pytest.raises(ValueError):
        validar_alias("L")


def test_alias_en_los_limites():
    assert validar_alias("Lu") == "Lu"
    assert validar_alias("A" * 20) == "A" * 20

    with pytest.raises(ValueError):
        validar_alias("A" * 21)


def crear_pregunta():
    return Pregunta(
        id="F01",
        dificultad="facil",
        enunciado="¿Pregunta?",
        opciones=["A", "B", "C", "D"],
        correcta=3,
        extras=["E", "F"],
        pista_texto="Pista",
        pista_imagen="img/F01.png",
    )


def test_es_correcta():
    pregunta = crear_pregunta()

    assert pregunta.es_correcta(3) is True
    assert pregunta.es_correcta(0) is False


def test_pregunta_con_tres_opciones_es_invalida():
    with pytest.raises(ValueError):
        Pregunta("X", "facil", "¿?", ["A", "B", "C"], 0, [], "", "")


def test_todas_las_preguntas_del_banco_se_pueden_crear():
    ruta = Path(__file__).resolve().parent.parent / "data" / "preguntas.json"

    datos = json.loads(ruta.read_text(encoding="utf-8"))
    preguntas = [Pregunta.desde_dict(d) for d in datos]

    assert len(preguntas) == 20
