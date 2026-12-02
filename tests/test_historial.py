import pytest

from juego.historial import (
    HistorialError,
    cargar_historial,
    guardar_partida,
    siguiente_consecutivo,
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