
import pytest

from juego.modelos import Pregunta, Partida


def crear_preguntas():
    """Crea las 10 preguntas necesarias para una partida de prueba."""

    preguntas = []

    for i in range(10):
        preguntas.append(
            Pregunta(
                id=f"P{i + 1}",
                dificultad="facil",
                enunciado=f"Pregunta {i + 1}",
                opciones=["A", "B", "C", "D"],
                correcta=0,
                extras=["E", "F"],
                pista_texto="Pista de prueba",
                pista_imagen="img/prueba.png",
            )
        )

    return preguntas


def crear_partida():
    return Partida("Jugador", crear_preguntas())


def test_partida_inicia_correctamente():
    partida = crear_partida()

    assert partida.alias == "Jugador"
    assert partida.numero_actual == 1
    assert partida.aciertos == 0
    assert partida.errores == 0
    assert partida.puntaje == 0
    assert partida.terminada is False


def test_respuesta_correcta_suma_diez_puntos():
    partida = crear_partida()

    resultado = partida.responder(0)

    assert resultado["correcta"] is True
    assert partida.aciertos == 1
    assert partida.puntaje == 10


def test_respuesta_incorrecta_registra_error():
    partida = crear_partida()

    resultado = partida.responder(1)

    assert resultado["correcta"] is False
    assert partida.errores == 1
    assert partida.puntaje == 0


def test_respuesta_repetida_no_suma_puntos():
    partida = crear_partida()

    partida.responder(0)
    resultado = partida.responder(0)

    assert resultado["correcta"] is True
    assert partida.aciertos == 1
    assert partida.puntaje == 10


def test_no_permite_avanzar_sin_responder():
    partida = crear_partida()

    with pytest.raises(ValueError):
        partida.siguiente()


def test_avanza_a_la_siguiente_pregunta():
    partida = crear_partida()

    partida.responder(0)
    siguiente = partida.siguiente()

    assert partida.numero_actual == 2
    assert siguiente.id == "P2"


def test_finaliza_despues_de_diez_preguntas():
    partida = crear_partida()

    for _ in range(10):
        partida.responder(0)
        partida.siguiente()

    assert partida.terminada is True
    assert partida.aciertos == 10
    assert partida.puntaje == 100


def test_escudo_permite_segunda_oportunidad():
    partida = crear_partida()

    resultado_comodin = partida.usar_comodin("escudo")
    resultado_error = partida.responder(1)

    assert resultado_comodin["activo"] is True
    assert resultado_error["segunda_oportunidad"] is True
    assert partida.errores == 0
    assert partida.aciertos == 0

    resultado_correcto = partida.responder(0)

    assert resultado_correcto["correcta"] is True
    assert partida.aciertos == 1
    assert partida.puntaje == 10


def test_pista_textual():
    partida = crear_partida()

    resultado = partida.usar_comodin("pista_texto")

    assert resultado["pista"] == "Pista de prueba"
    assert partida.comodines_disponibles["pista_texto"] is False


def test_pista_visual():
    partida = crear_partida()

    resultado = partida.usar_comodin("pista_visual")

    assert resultado["imagen"] == "img/prueba.png"
    assert partida.comodines_disponibles["pista_visual"] is False


def test_no_permite_reutilizar_comodin():
    partida = crear_partida()

    partida.usar_comodin("escudo")

    with pytest.raises(ValueError):
        partida.usar_comodin("escudo")


def test_no_permite_comodin_invalido():
    partida = crear_partida()

    with pytest.raises(ValueError):
        partida.usar_comodin("comodin_inexistente")


def test_opcion_bloqueada_por_escudo_no_se_puede_repetir():
    partida = crear_partida()

    partida.usar_comodin("escudo")
    partida.responder(1)

    with pytest.raises(ValueError):
        partida.responder(1)


def test_no_permite_responder_despues_de_terminar():
    partida = crear_partida()

    for _ in range(10):
        partida.responder(0)
        partida.siguiente()

    with pytest.raises(ValueError):
        partida.responder(0)
