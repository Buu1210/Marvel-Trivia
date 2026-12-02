import pytest

from juego.historial import (
    HistorialError,
    cargar_historial,
    guardar_partida,
    siguiente_consecutivo,
    clasificacion,
)


def test_historial_inexistente_devuelve_lista_vacia(tmp_path):
    ruta = tmp_path / "no_existe.json"
    assert cargar_historial(ruta) == []

def test_historial_danado_lanza_error(tmp_path):
    ruta = tmp_path / "historial.json"
    ruta.write_text("esto no es JSON {{{", encoding="utf-8")
    with pytest.raises(HistorialError):
        cargar_historial(ruta)

def test_consecutivo_empieza_en_uno():
    assert siguiente_consecutivo([]) == 1


def test_consecutivo_sigue_al_mayor():
    historial = [{"consecutivo": 1}, {"consecutivo": 7}, {"consecutivo": 3}]
    assert siguiente_consecutivo(historial) == 8

def test_guardar_crea_registro_y_se_recupera(tmp_path):
    ruta = tmp_path / "historial.json"
    registro = guardar_partida(ruta, "Luna", "clasico", 7, 3, 70)
    assert registro["consecutivo"] == 1
    assert cargar_historial(ruta) == [registro]

def test_consecutivo_continua_despues_de_reabrir(tmp_path):
    ruta = tmp_path / "historial.json"
    guardar_partida(ruta, "Luna", "clasico", 7, 3, 70)
    guardar_partida(ruta, "Sol", "clasico", 5, 5, 50)
    tercera = guardar_partida(ruta, "Luna", "clasico", 9, 1, 90)
    assert tercera["consecutivo"] == 3


def test_guardar_no_sobrescribe_historial_danado(tmp_path):
    ruta = tmp_path / "historial.json"
    contenido_original = "esto no es JSON {{{"
    ruta.write_text(contenido_original, encoding="utf-8")
    with pytest.raises(HistorialError):
        guardar_partida(ruta, "Luna", "clasico", 7, 3, 70)
    assert ruta.read_text(encoding="utf-8") == contenido_original

def test_clasificacion_top5_con_desempate(tmp_path):
    ruta = tmp_path / "historial.json"
    for puntaje in [50, 90, 90, 20, 80, 100]:
        guardar_partida(ruta, "Jugador", "clasico", puntaje // 10, 10 - puntaje // 10, puntaje)

    top = clasificacion(cargar_historial(ruta), "clasico")

    assert [p["puntaje"] for p in top] == [100, 90, 90, 80, 50]
    assert top[1]["consecutivo"] < top[2]["consecutivo"]  # el primer 90 va antes

def test_clasificacion_separa_por_modo():
    historial = [
        {"consecutivo": 1, "modo": "clasico", "puntaje": 70},
        {"consecutivo": 2, "modo": "comodines", "puntaje": 900},
    ]
    top = clasificacion(historial, "clasico")
    assert len(top) == 1 and top[0]["puntaje"] == 70

def test_fallo_al_escribir_lanza_error_y_conserva_historial(tmp_path, monkeypatch):
    ruta = tmp_path / "historial.json"
    guardar_partida(ruta, "Luna", "clasico", 7, 3, 70)
    contenido_original = ruta.read_text(encoding="utf-8")

    def falla_al_reemplazar(origen, destino):
        raise OSError("Disco lleno (simulado)")

    monkeypatch.setattr("juego.historial.os.replace", falla_al_reemplazar)

    with pytest.raises(HistorialError):
        guardar_partida(ruta, "Sol", "clasico", 9, 1, 90)

    assert ruta.read_text(encoding="utf-8") == contenido_original
    assert not (tmp_path / "historial.json.tmp").exists()