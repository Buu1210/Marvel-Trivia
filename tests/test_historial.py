import pytest

from juego.historial import HistorialError, cargar_historial, siguiente_consecutivo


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