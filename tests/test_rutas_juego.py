"""Pruebas de las rutas del juego: una partida completa a través del servidor."""

import json

import pytest

import app as servidor
from juego.historial import HistorialError


@pytest.fixture
def cliente(tmp_path, monkeypatch):
    """Servidor de prueba con historial temporal y sin partida en curso."""
    ruta = tmp_path / "historial.json"
    monkeypatch.setattr(servidor, "RUTA_HISTORIAL", ruta)
    monkeypatch.setattr(servidor, "partida_actual", None)
    return servidor.app.test_client(), ruta


# ---------- funciones de ayuda ----------

def iniciar(cliente_web, alias="Luna"):
    return cliente_web.post("/api/partida", json={"alias": alias, "modo": "clasico"})


def opcion_correcta():
    return servidor.partida_actual.pregunta_actual().correcta


def opcion_incorrecta():
    return (opcion_correcta() + 1) % 4


def jugar_partida(cliente_web, aciertos):
    """Juega las 10 preguntas acertando las primeras `aciertos`.

    Devuelve la respuesta del último /api/siguiente (el resultado final).
    """
    for numero in range(1, 11):
        opcion = opcion_correcta() if numero <= aciertos else opcion_incorrecta()
        cliente_web.post("/api/responder", json={"opcion": opcion})
        respuesta = cliente_web.post("/api/siguiente")
    return respuesta


def partidas_guardadas(ruta):
    if not ruta.exists():
        return []
    return json.loads(ruta.read_text(encoding="utf-8"))


# ---------- iniciar partida (RF1, P1) ----------

@pytest.mark.parametrize("alias", ["", "   ", "L"])
def test_alias_invalido_no_inicia_partida(cliente, alias):
    cliente_web, _ = cliente
    respuesta = iniciar(cliente_web, alias)
    assert respuesta.status_code == 400
    assert "error" in respuesta.get_json()


def test_iniciar_devuelve_pregunta_sin_respuesta_correcta(cliente):
    cliente_web, _ = cliente
    respuesta = iniciar(cliente_web)
    pregunta = respuesta.get_json()["pregunta"]
    assert respuesta.status_code == 201
    assert pregunta["numero_actual"] == 1
    assert "correcta" not in pregunta


def test_sin_partida_activa_no_se_puede_responder(cliente):
    cliente_web, _ = cliente
    respuesta = cliente_web.post("/api/responder", json={"opcion": 0})
    assert respuesta.status_code == 400


# ---------- responder y avanzar (RF3, P2) ----------

def test_no_se_puede_avanzar_sin_responder(cliente):
    cliente_web, _ = cliente
    iniciar(cliente_web)
    assert cliente_web.post("/api/siguiente").status_code == 400


def test_confirmar_dos_veces_suma_una_sola_vez(cliente):
    cliente_web, _ = cliente
    iniciar(cliente_web)
    correcta = opcion_correcta()
    cliente_web.post("/api/responder", json={"opcion": correcta})
    datos = cliente_web.post("/api/responder", json={"opcion": correcta}).get_json()
    assert datos["aciertos"] == 1
    assert datos["puntaje"] == 10


# ---------- partida completa y guardado (P3, RF5) ----------

def test_partida_de_7_aciertos_guarda_un_registro_con_70(cliente):
    cliente_web, ruta = cliente
    iniciar(cliente_web)
    final = jugar_partida(cliente_web, aciertos=7).get_json()

    assert final["terminada"] is True
    assert final["guardada"] is True
    assert (final["aciertos"], final["errores"], final["puntaje"]) == (7, 3, 70)

    guardadas = partidas_guardadas(ruta)
    assert len(guardadas) == 1
    assert guardadas[0]["alias"] == "Luna" and guardadas[0]["puntaje"] == 70


def test_pulsar_siguiente_al_final_no_guarda_dos_veces(cliente):
    cliente_web, ruta = cliente
    iniciar(cliente_web)
    jugar_partida(cliente_web, aciertos=10)
    cliente_web.post("/api/siguiente")
    cliente_web.post("/api/siguiente")
    assert len(partidas_guardadas(ruta)) == 1


def test_partida_incompleta_no_se_guarda(cliente):
    cliente_web, ruta = cliente
    iniciar(cliente_web)
    for _ in range(5):
        cliente_web.post("/api/responder", json={"opcion": opcion_correcta()})
        cliente_web.post("/api/siguiente")
    iniciar(cliente_web, "Sol")  # abandona la primera y empieza otra
    assert partidas_guardadas(ruta) == []


# ---------- nueva partida (RF7, P4) ----------

def test_nueva_partida_empieza_en_cero_y_conserva_la_anterior(cliente):
    cliente_web, ruta = cliente
    iniciar(cliente_web, "Luna")
    jugar_partida(cliente_web, aciertos=7)

    datos = iniciar(cliente_web, "Luna").get_json()
    assert datos["aciertos"] == 0 and datos["puntaje"] == 0

    final = jugar_partida(cliente_web, aciertos=0).get_json()
    assert final["puntaje"] == 0
    assert [p["puntaje"] for p in partidas_guardadas(ruta)] == [70, 0]


# ---------- fallo al guardar (P7) ----------

def test_fallo_al_guardar_avisa_y_no_anuncia_exito(cliente, monkeypatch):
    cliente_web, ruta = cliente

    def guardar_que_falla(*argumentos):
        raise HistorialError("No se pudo guardar la partida en el historial.")

    monkeypatch.setattr(servidor, "guardar_partida", guardar_que_falla)
    iniciar(cliente_web)
    respuesta = jugar_partida(cliente_web, aciertos=7)

    assert respuesta.status_code == 500
    assert respuesta.get_json()["guardada"] is False
    assert "error" in respuesta.get_json()
    assert partidas_guardadas(ruta) == []


# ---------- comodines ----------

def test_pista_de_texto_se_usa_una_sola_vez(cliente):
    cliente_web, _ = cliente
    iniciar(cliente_web)
    primera = cliente_web.post("/api/comodin", json={"tipo": "pista_texto"})
    segunda = cliente_web.post("/api/comodin", json={"tipo": "pista_texto"})
    assert primera.status_code == 200 and primera.get_json()["pista"]
    assert segunda.status_code == 400


def test_escudo_da_segunda_oportunidad_sin_contar_error(cliente):
    cliente_web, _ = cliente
    iniciar(cliente_web)
    cliente_web.post("/api/comodin", json={"tipo": "escudo"})

    primer_intento = cliente_web.post("/api/responder", json={"opcion": opcion_incorrecta()}).get_json()
    assert primer_intento["segunda_oportunidad"] is True
    assert primer_intento["errores"] == 0

    segundo_intento = cliente_web.post("/api/responder", json={"opcion": opcion_correcta()}).get_json()
    assert segundo_intento["correcta"] is True
    assert segundo_intento["aciertos"] == 1
