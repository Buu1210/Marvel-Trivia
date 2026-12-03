
from juego.banco import cargar_preguntas, seleccionar_preguntas


def test_cargar_preguntas():
    preguntas = cargar_preguntas()

    assert len(preguntas) == 20


def test_seleccionar_diez_preguntas():
    seleccionadas = seleccionar_preguntas()

    assert len(seleccionadas) == 10


def test_distribucion_de_dificultades():
    seleccionadas = seleccionar_preguntas()

    dificultades = [
        pregunta.dificultad for pregunta in seleccionadas
    ]

    assert dificultades.count("facil") == 3
    assert dificultades.count("intermedia") == 3
    assert dificultades.count("dificil") == 3
    assert dificultades.count("muy_dificil") == 1


def test_no_se_repite_ninguna_pregunta():
    seleccionadas = seleccionar_preguntas()

    identificadores = [
        pregunta.id for pregunta in seleccionadas
    ]

    assert len(identificadores) == len(set(identificadores))
