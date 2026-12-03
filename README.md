Marvel Trivia

Trivia de 10 preguntas sobre el universo Marvel, con dificultad creciente, tres comodines y una clasificación de las 5 mejores partidas que se conserva entre sesiones.

Tema: Marvel · Lenguaje: Python 3.12+ · Interfaz: web local con Flask (HTML, CSS y JavaScript) · Datos: JSON · Repositorio: https://github.com/Buu1210/Marvel-Trivia

1. Integrantes y aportes
Integrante	Aportes
Zaira Ramírez Mejía	Diseño en Figma. Interfaz web (templates/index.html, static/css, static/js/trivia.js): pantallas de inicio, juego, historial de respuestas y Top 5; ventanas de comodines; interfaz del Modo Plus.
Juan Fernando Sánchez	Lógica del juego (juego/modelos.py, juego/banco.py): clases Pregunta y Partida, validación del alias, selección de preguntas, comodines y segunda oportunidad. Rutas del juego en app.py. Pruebas unitarias U1–U3 y de modelos y banco.
Juan José Herrera	Persistencia (juego/historial.py): guardado seguro, consecutivo y clasificación. Servidor base y ruta de clasificación en app.py. Conexión del JavaScript con las rutas del servidor. Pruebas de historial, servidor y rutas de punta a punta. README y entrega.
Todos	Banco de 20 preguntas e imágenes de pistas [completar quién hizo qué]. Pruebas manuales P1–P7.
2. Cómo se juega (Modo Clásico)

Se escribe un alias (2 a 20 caracteres) y se responden 10 preguntas de 4 opciones: 1–3 fáciles, 4–6 intermedias, 7–9 difíciles y 10 muy difícil, elegidas al azar entre 5 por nivel. Hay que elegir y Confirmar; se muestra si acertó y luego Siguiente. Cada acierto vale 10 puntos. Al final se ven aciertos, errores y puntaje sobre 100, la partida se guarda una sola vez y aparece en el Top 5.

Comodines (uno de cada uno por partida, no cambian el puntaje): escudo (si falla, bloquea esa opción y permite elegir otra sin contar el error), pista textual y pista visual.

Modo Plus (ampliación en desarrollo): la interfaz tiene ruleta, cartas y puntaje por posición, pero aún no está conectado al servidor y no se puede iniciar.

3. Instalación, ejecución y pruebas
bash
git clone https://github.com/Buu1210/Marvel-Trivia.git
cd Marvel-Trivia
python -m venv venv
venv\Scripts\activate          # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
python app.py                   # abrir http://127.0.0.1:5000  (detener: Ctrl + C)
python -m pytest -v             # pruebas automáticas (usan archivos temporales)

Si PowerShell no deja activar el entorno: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned.

4. Ubicación de los datos
Archivo	Contenido
data/preguntas.json	Banco de 20 preguntas (5 por dificultad) con opciones, respuesta correcta, pistas y 2 respuestas extra.
static/img/	Imágenes de las pistas visuales (F01.png … M05.png).
data/historial.json	Partidas terminadas: consecutivo, alias, modo, aciertos, errores y puntaje. Se crea solo con la primera partida y no se sube a Git.

Para empezar de cero, basta con borrar data/historial.json. Si está dañado o no se puede escribir, la aplicación muestra un error, no anuncia que guardó y no lo reemplaza.

5. Resultados de las pruebas
Pruebas manuales
ID	Acción	Resultado esperado	Obtenido	¿Coincide?
P1	Alias vacío o con espacios	No inicia; pide alias válido	[completar]	
P2	Confirmar sin elegir; acertar y confirmar varias veces	No avanza; suma solo 10	[completar]	
P3	7 correctas y 3 incorrectas	7 / 3 / 70; un solo registro	[completar]	
P4	Jugar de nuevo y fallar todo	0 puntos; la anterior se conserva	[completar]	
P5	Partidas de 50, 90, 90, 20, 80, 100; reiniciar	100, 90, 90, 80, 50	[completar]	
P6	Copia sin historial	Abre y guarda la primera	[completar]	
P7	historial.json dañado o de solo lectura	Mensaje claro; no anuncia éxito ni lo borra	[completar]	
Pruebas automáticas — [completar: N] aprobadas con python -m pytest -v
tests/test_partida.py [confirmar nombre]: U1 un acierto suma 1 y 10 puntos · U2 un error no suma · U3 la misma respuesta dos veces cuenta una vez.
test_modelos.py, test_banco.py: alias, preguntas válidas y 10 preguntas en orden de dificultad.
test_historial.py: guardar y recuperar, consecutivo entre sesiones, Top 5 con desempate (P5), archivo dañado y fallo al escribir (P7).
test_app.py, test_rutas_juego.py: partidas completas por el servidor (7/3 = 70 con un solo registro, partida incompleta no se guarda, fallo al guardar).

Prueba con un compañero [completar]: un estudiante de otro grupo jugó sin instrucciones. Dificultad observada: … Mejora realizada: …

6. Paradigma, estructuras y organización

Orientado a objetos: Pregunta guarda sus datos y comprueba una opción (es_correcta). Partida guarda el estado (pregunta actual, aciertos, errores, comodines) y ofrece responder, siguiente y usar_comodin; el puntaje se calcula a partir de los aciertos.

Por eventos: la interfaz reacciona a clics y teclas y llama a rutas del servidor (/api/partida, /api/responder, /api/siguiente, /api/comodin, /api/clasificacion) que responden en JSON.

Tres capas: interfaz (templates/, static/), que no conoce la respuesta correcta; lógica (juego/modelos.py, juego/banco.py), que se prueba sin navegador; y datos (juego/historial.py).

Estructuras: lista de 10 Pregunta (el orden importa); diccionarios para la distribución por dificultad y los comodines; un conjunto para las opciones bloqueadas por el escudo; y una lista de diccionarios en JSON para el historial, legible y fácil de ordenar.

Decisiones: responder y siguiente están separados para mostrar el resultado antes de avanzar (RF3) y no sumar dos veces (U3). La partida se marca guardada para no duplicar registros (RF5). El historial se escribe en un archivo temporal y luego reemplaza al original, así una falla no lo daña (P7). El Top ordena por puntaje y, en empate, por consecutivo (RF6).