import pytest

from juego.historial import HistorialError, cargar_historial


def test_historial_inexistente_devuelve_lista_vacia(tmp_path):
    ruta = tmp_path / "no_existe.json"
    assert cargar_historial(ruta) == []

def test_historial_danado_lanza_error(tmp_path):
    ruta = tmp_path / "historial.json"
    ruta.write_text("esto no es JSON {{{", encoding="utf-8")
    with pytest.raises(HistorialError):
        cargar_historial(ruta)