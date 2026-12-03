# Marvel Trivia

Trivia de 10 preguntas sobre el universo Marvel, con dificultad creciente, tres comodines y una clasificación de las 5 mejores partidas que se conserva entre sesiones.

**Tema:** Marvel · **Lenguaje:** Python 3.12+ · **Interfaz:** web local con Flask (HTML, CSS y JavaScript) · **Datos:** JSON.

**Repositorio:** https://github.com/Buu1210/Marvel-Trivia

## 1. Integrantes y aportes

| Integrante | Aportes |
|---|---|
| Zaira Ramírez Mejía | Diseño en Figma. Interfaz web (`templates/index.html`, `static/css`, `static/js/trivia.js`): pantallas de inicio, juego, historial de respuestas y Top 5; ventanas de comodines; interfaz del Modo Plus. Mejora de validación visual del alias y correcciones finales de integración, backend y pruebas. |
| Juan Fernando Sánchez Hoyos | Lógica del juego (`juego/modelos.py`, `juego/banco.py`): clases Pregunta y Partida, validación del alias, selección de preguntas, comodines y segunda oportunidad. Rutas del juego en `app.py`. Pruebas unitarias U1–U3 y de modelos y banco. |
| Juan José Herrera Rengifo | Persistencia (`juego/historial.py`): guardado seguro, consecutivo y clasificación. Servidor base y ruta de clasificación en `app.py`. Conexión de JavaScript con las rutas del servidor. Pruebas de historial, servidor y rutas de punta a punta. Incorporación del banco de 20 preguntas y las imágenes de pistas. README y entrega. |
| Todos | Pruebas manuales P1–P7 y validación final del proyecto. |

## 2. Cómo se juega (Modo Clásico)

Se escribe un alias de 2 a 20 caracteres y se responden 10 preguntas de cuatro opciones: tres fáciles, tres intermedias, tres difíciles y una muy difícil, seleccionadas aleatoriamente entre cinco preguntas por nivel.

El jugador selecciona una respuesta y presiona Confirmar. Se muestra si acertó y luego puede avanzar con Siguiente. Cada acierto vale 10 puntos. Al finalizar se muestran los aciertos, errores y puntaje sobre 100. La partida se guarda una sola vez y puede aparecer en el Top 5 según su puntuación.

El botón Jugar de nuevo permite iniciar otra partida conservando el alias y los registros anteriores.

**Comodines:** uno de cada tipo por partida, sin modificar el puntaje:

- Escudo: bloquea una respuesta incorrecta y permite otro intento sin contabilizar el primer error.
- Pista textual: muestra una ayuda relacionada con la pregunta.
- Pista visual: muestra una imagen relacionada con la pregunta.

**Modo Plus:** ampliación en desarrollo. La interfaz contiene ruleta, cartas y puntuación variable, pero todavía no está conectada al servidor y no permite iniciar partidas.

## 3. Instalación, ejecución y pruebas

Clonar el repositorio y crear el entorno virtual:

```bash
git clone https://github.com/Buu1210/Marvel-Trivia.git
cd Marvel-Trivia
python -m venv venv
```

Activar el entorno virtual en Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

En macOS o Linux:

```bash
source venv/bin/activate
```

Instalar las dependencias y ejecutar la aplicación:

```bash
python -m pip install -r requirements.txt
python app.py
```

Abrir http://127.0.0.1:5000 en el navegador.

Para detener el servidor, presionar Ctrl + C.

Ejecutar las pruebas automáticas:

```bash
python -m pytest -v
```

Las pruebas utilizan archivos temporales para no modificar el historial real.

## 4. Ubicación de los datos

| Archivo | Contenido |
|---|---|
| `data/preguntas.json` | Banco de 20 preguntas (cinco por dificultad), opciones, respuesta correcta, pistas y dos respuestas adicionales. |
| `static/img/` | Imágenes correspondientes a las pistas visuales. |
| `data/historial.json` | Partidas terminadas: consecutivo, alias, modo, aciertos, errores y puntaje. Se crea al finalizar la primera partida y no se sube a Git. |

Para comenzar de cero, se puede eliminar el historial local, previa copia de seguridad si se necesitan conservar los registros.

Si el archivo está dañado o no se puede escribir, la aplicación informa del error sin anunciar un guardado exitoso.

## 5. Resultados de las pruebas

### Pruebas manuales

| ID | Acción | Resultado esperado | Resultado obtenido | ¿Coincide? |
|---|---|---|---|---|
| P1 | Alias vacío o con espacios. | No inicia y solicita un alias válido. | Se rechazaron los alias inválidos y se mostró el mensaje de error junto al campo. | Sí |
| P2 | Confirmar sin elegir; acertar y confirmar varias veces. | No avanza y suma únicamente 10 puntos. | Se impidió confirmar sin seleccionar una respuesta y el acierto se contabilizó una sola vez. | Sí |
| P3 | Obtener siete aciertos y tres errores. | 7 aciertos, 3 errores, 70 puntos y un registro. | Se obtuvieron 7 aciertos, 3 errores y 70/100 puntos. La partida se guardó correctamente. | Sí |
| P4 | Jugar de nuevo y fallar todas las preguntas. | 0 puntos y conservación de la partida anterior. | La nueva partida inició desde cero, conservó el alias y mantuvo el registro anterior. | Sí |
| P5 | Partidas de 50, 90, 90, 20, 80 y 100 puntos; reiniciar. | Top de 100, 90, 90, 80 y 50 puntos. | La clasificación mantuvo el orden descendente, respetó el desempate por consecutivo y conservó los resultados después del reinicio. | Sí |
| P6 | Ejecutar sin historial previo. | Abre y guarda la primera partida. | La aplicación inició correctamente y creó el archivo de historial al finalizar la primera partida. | Sí |
| P7 | Historial dañado o fallo de escritura. | Mensaje de error, sin anunciar éxito ni sobrescribir el archivo. | Se informó el error de guardado sin anunciar éxito ni sobrescribir el historial dañado. | Sí |

**Resultado: 7 pruebas manuales realizadas satisfactoriamente.**

### Pruebas automáticas

Se ejecutaron mediante `python -m pytest -v` en Windows, con Python 3.14.10 y pytest 9.2.0.

**Resultado: 55 pruebas aprobadas, 0 fallidas, en 1,02 segundos.**

| Archivo | Pruebas aprobadas |
|---|---:|
| `tests/test_app.py` | 4 |
| `tests/test_banco.py` | 5 |
| `tests/test_historial.py` | 10 |
| `tests/test_modelos.py` | 8 |
| `tests/test_partida.py` | 14 |
| `tests/test_rutas_juego.py` | 14 |
| **Total** | **55** |

Las pruebas U1, U2 y U3 se encuentran en `tests/test_partida.py`:

- **U1:** `test_respuesta_correcta_suma_diez_puntos`.
- **U2:** `test_respuesta_incorrecta_registra_error`.
- **U3:** `test_respuesta_repetida_no_suma_puntos`.

Todas aprobaron correctamente.

También se verificó la selección aleatoria mediante tres ejecuciones independientes, obteniendo diferentes preguntas y conservando la distribución 3–3–3–1, sin repeticiones dentro de cada partida.

### Usabilidad

Se implementó una mejora en la validación del alias: el mensaje de error aparece debajo del campo de entrada, en lugar de una alerta emergente. El campo inválido se identifica visualmente y el mensaje desaparece al modificar su contenido.

La modificación conserva el diseño original y facilita la corrección de errores sin interrumpir la interacción.

**Prueba con estudiante de otro grupo:** pendiente de registrar la dificultad observada y la validación de la mejora.

## 6. Paradigma, estructuras y organización

**Orientado a objetos:** `Pregunta` encapsula sus datos y comprueba la opción seleccionada mediante `es_correcta`. `Partida` administra el estado, los aciertos, errores y comodines mediante los métodos `responder`, `siguiente` y `usar_comodin`. El puntaje se calcula a partir de los aciertos.

**Por eventos:** la interfaz responde a clics y acciones del teclado mediante JavaScript, realizando solicitudes HTTP a Flask, que responde en formato JSON.

**Arquitectura de tres capas:**

- Presentación: `templates/` y `static/`.
- Lógica: `juego/modelos.py` y `juego/banco.py`.
- Persistencia: `juego/historial.py`.

**Estructuras de datos:** listas para las preguntas, diccionarios para la distribución de dificultad y los comodines, conjuntos para las opciones bloqueadas por el escudo y listas de diccionarios JSON para el historial.

**Decisiones de implementación:** las operaciones de responder y avanzar están separadas para mostrar el resultado antes de continuar (RF3) y evitar duplicar la puntuación (U3). La partida se marca como guardada para impedir registros duplicados (RF5). El historial utiliza un archivo temporal antes de reemplazar el original para proteger la información ante errores (P7). El Top 5 ordena por puntaje descendente y consecutivo ascendente en caso de empate (RF6).