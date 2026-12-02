"""Manejo del historial de partidas: cargar, guardar y clasificar."""

import json
import os


class HistorialError(Exception):
    """Se lanza cuando el historial no se puede leer o guardar."""
    



def cargar_historial(ruta):
    """Devuelve la lista de partidas guardadas.

    - Si el archivo no existe: devuelve [] (primera vez que se juega).
    - Si el archivo está dañado o no se puede leer: lanza HistorialError.
      Nunca devolver [] en este caso, porque se borraría el historial al guardar.
    """
    try:
        with open(ruta, "r", encoding="utf-8") as archivo:
            datos = json.load(archivo)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        raise HistorialError("El archivo del historial está dañado y no se pudo leer.")
    except OSError:
        raise HistorialError("No se pudo abrir el archivo del historial.")

    if not isinstance(datos, list):
        raise HistorialError("El historial no tiene el formato esperado.")
    return datos
    


def siguiente_consecutivo(historial):
    """Devuelve el consecutivo más alto + 1, o 1 si el historial está vacío."""
    if not historial:
        return 1
    return max(partida["consecutivo"] for partida in historial) + 1
    


def guardar_partida(ruta, alias, modo, aciertos, errores, puntaje):
    """Agrega una partida terminada al historial y devuelve el registro creado.

    Escribe primero en un archivo temporal y luego lo reemplaza con os.replace,
    para no dañar el original si algo falla. Si falla, lanza HistorialError.
    """
    historial = cargar_historial(ruta)
    registro = {
        "consecutivo": siguiente_consecutivo(historial),
        "alias": alias,
        "modo": modo,
        "aciertos": aciertos,
        "errores": errores,
        "puntaje": puntaje,
    }
    historial.append(registro)

    ruta_temporal = str(ruta) + ".tmp"
    try:
        carpeta=os.path.dirname(ruta)
        if carpeta:
            os.makedirs(carpeta, exist_ok=True)
        with open(ruta_temporal, "w", encoding="utf-8") as archivo:
            json.dump(historial, archivo, ensure_ascii=False, indent=2)
        os.replace(ruta_temporal, ruta)
    except OSError:
        if os.path.exists(ruta_temporal):
            os.remove(ruta_temporal)
        raise HistorialError("No se pudo guardar el historial.")
    return registro

    


def clasificacion(historial, modo, cantidad=5):
    """Devuelve las mejores partidas del modo indicado.

    Orden: puntaje de mayor a menor; en empate, primero el consecutivo menor.
    """
    del_modo = [partida for partida in historial if partida["modo"] == modo]
    ordenadas = sorted(del_modo, key=lambda p: (-p["puntaje"], p["consecutivo"]))
    return ordenadas[:cantidad]
    pass