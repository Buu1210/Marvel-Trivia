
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

def test_preguntas_salen_en_orden_de_dificultad():
    orden_esperado = ["facil"] * 3 + ["intermedia"] * 3 + ["dificil"] * 3 + ["muy_dificil"]
    for _ in range(20):  # se repite porque la selección es al azar
        seleccion = seleccionar_preguntas()
        assert [p.dificultad for p in seleccion] == orden_esperado
