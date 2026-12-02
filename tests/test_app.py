import pytest

import app as servidor
from juego.historial import guardar_partida


@pytest.fixture
def cliente(tmp_path, monkeypatch):
    """Cliente de prueba que usa un historial temporal en vez del real."""
    ruta = tmp_path / "historial.json"
    monkeypatch.setattr(servidor, "RUTA_HISTORIAL", ruta)
    return servidor.app.test_client(), ruta


def test_clasificacion_sin_historial_devuelve_lista_vacia(cliente):
    cliente_web, _ = cliente
    respuesta = cliente_web.get("/api/clasificacion?modo=clasico")
    assert respuesta.status_code == 200
    assert respuesta.get_json()["partidas"] == []


def test_clasificacion_devuelve_partidas_guardadas(cliente):
    cliente_web, ruta = cliente
    guardar_partida(ruta, "Luna", "clasico", 7, 3, 70)
    respuesta = cliente_web.get("/api/clasificacion?modo=clasico")
    partidas = respuesta.get_json()["partidas"]
    assert len(partidas) == 1 and partidas[0]["alias"] == "Luna"


def test_clasificacion_con_historial_danado_devuelve_error(cliente):
    cliente_web, ruta = cliente
    ruta.write_text("esto no es JSON {{{", encoding="utf-8")
    respuesta = cliente_web.get("/api/clasificacion?modo=clasico")
    assert respuesta.status_code == 500
    assert "error" in respuesta.get_json()


def test_modo_invalido_devuelve_error(cliente):
    cliente_web, _ = cliente
    respuesta = cliente_web.get("/api/clasificacion?modo=inventado")
    assert respuesta.status_code == 400

def test_preguntas_demo_devuelve_10_por_dificultad(cliente):
    cliente_web, _ = cliente
    respuesta = cliente_web.get("/api/preguntas-demo")
    preguntas = respuesta.get_json()
    assert respuesta.status_code == 200
    assert [p["dificultad"] for p in preguntas] == (
        ["facil"] * 3 + ["intermedia"] * 3 + ["dificil"] * 3 + ["muy_dificil"]
    )
    assert len({p["id"] for p in preguntas}) == 10