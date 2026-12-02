Marvel Trivia

Borrador de diseño para el equipo. Recoge las reglas acordadas hasta ahora. Las secciones marcadas (pendiente) se completan durante el desarrollo; al final este archivo se convierte en el README de entrega (máx. 3 páginas).

	
Tema	Marvel
Lenguaje	Python 3
Interfaz	Web local con Flask (HTML, CSS y JavaScript)
Datos	Archivos JSON (data/preguntas.json, data/historial.json)
Integrantes y aportes	Zaira Ramirez Mejia, Juan Fernando Sanchez, Juan Jose Herrera
1. Idea general

Una trivia de 10 preguntas con dificultad creciente y dos modos de juego:

Modo Clásico: cumple los requisitos de la guía (RF1–RF7). 10 preguntas, 4 opciones, 10 puntos por acierto y puntaje sobre 100, con tres comodines: escudo, pista textual y pista visual.
Modo Comodines: la misma trivia con comodines, cartas y un puntaje propio más alto. Es la ampliación del proyecto.

Cada modo tiene su propia clasificación (top 5), porque los puntajes no son comparables entre sí.

2. Flujo de una partida (ambos modos)
Inicio: la persona escribe un alias (2 a 20 caracteres sin contar espacios al inicio y al final), elige el modo y pulsa Iniciar partida.
Preguntas: responde 10 preguntas, una a la vez. Junto al avance se muestran el valor y la dificultad de la pregunta, por ejemplo "Pregunta 3 de 10 · Fácil · 10 pts" en el Clásico o "Pregunta 5 de 10 · Intermedia · 200 pts" en Comodines. Las opciones aparecen una por una.
Confirmar: debe seleccionar una opción y confirmar. La respuesta se evalúa una sola vez y se muestra si acertó o falló antes de pasar a la siguiente.
Cierre: ve aciertos, errores y puntaje final (en el Modo Comodines, el puntaje final redondeado). La partida se guarda una sola vez y una partida incompleta no se guarda.
Clasificación y nueva partida: consulta el top 5 del modo y puede volver a jugar con el mismo alias o con otro.
3. Banco de preguntas y dificultad

La dificultad depende del número de la pregunta dentro de la partida:

Pregunta n.º	Dificultad	Preguntas en el banco
1 – 3	Fácil	5
4 – 6	Intermedia	5
7 – 9	Difícil	5
10	Muy difícil	5
—	Muy fácil (solo por la ruleta)	2
	Total	22
En cada posición se elige al azar una pregunta del nivel que corresponde y no se repite en la misma partida, así que cada intento es distinto.
Cada pregunta tiene: identificador, dificultad, enunciado, 4 opciones con una sola correcta, 2 respuestas extra (incorrectas), una pista textual y una pista visual (imagen).
Con las reglas actuales, el banco alcanza para el peor caso de cada nivel: una bajada de dificultad más una vida extra en el mismo nivel.
4. Modo Comodines
4.1 Pantalla
┌──────────┬──────────────────────────────┬──────────┐
│ Comodín  │                              │  Carta   │
│ Comodín  │   Pregunta + 4 respuestas    │  Carta   │
│ Comodín  │                              │  Carta   │
│ Comodín  │                              │          │
└──────────┴──────────────────────────────┴──────────┘

A la izquierda, 4 comodines en recuadros pequeños; en el centro, la pregunta; a la derecha, 3 cartas.

4.2 Comodines (1 unidad de cada uno; se usan durante la pregunta)
Comodín	Efecto
Respuesta escudo	Se escoge una respuesta. Si es incorrecta, se pone en rojo, queda bloqueada y se puede escoger otra; si la segunda también falla, cuenta como error. Si la primera es correcta, el comodín se gasta igual y se avanza normalmente.
Pista textual	Muestra la pista de texto propia de la pregunta.
Pista visual	Muestra la imagen propia de la pregunta.
Ruleta	Gira y da uno de estos premios al azar (ver 4.3).

Reglas de los comodines

Una vez seleccionado, un comodín no se puede desactivar.
Se pueden usar varios en la misma pregunta.
Cada comodín usado reduce un 15 % los puntos de esa pregunta, también la ruleta. Si se usan los 4, la pregunta pierde el 60 %.
4.3 Ruleta
Premio	Efecto
Vida extra	Se aplica sola en el primer error que se cometa después de obtenerla. Esa pregunta no cuenta como error y se muestra otra de la misma dificultad, sin avanzar el número de pregunta. Por ejemplo, si falla la 6, recibe otra pregunta como "Pregunta 6 de 10".
Doble puntaje	La pregunta en la que se gira la ruleta vale el doble si se responde bien.
Comodín extra	Suma una unidad de un comodín al azar entre escudo, pista textual y pista visual. La ruleta no puede volver a salir.
Bajar dificultad	La siguiente pregunta sale de un nivel menor. Si la siguiente ya es fácil, pasa a muy fácil. Es el único premio que no aplica en la pregunta 10: si sale ahí, se gira de nuevo. Los demás premios siguen siendo válidos en la pregunta 10.
4.4 Cartas (1 unidad de cada una; se activan solo entre preguntas)

Las cartas se activan antes de que aparezca la siguiente pregunta, nunca durante. Se pueden combinar y su efecto dura solo esa pregunta.

Carta	Efecto
Contrarreloj	Cuando aparece la última opción, empieza un reloj de 60 s. El multiplicador baja de forma continua de x2 (60 s restantes) a x1 (0 s). Si se acaba el tiempo, la pregunta da sus puntos normales.
Puntuación x2	La pregunta vale el doble si se responde bien.
+2 respuestas	La pregunta muestra sus 2 respuestas extra, es decir, 6 opciones con una sola correcta, y vale x1,5 si se responde bien.
4.5 Puntaje

El valor base depende del número de la pregunta, no de su dificultad real, así que bajar la dificultad no quita puntos:

Pregunta n.º	Valor base
1 – 3	100
4 – 6	200
7 – 9	300
10	400
puntos = base × (1 − 0,15 × comodines_usados) × carta_x2 × carta_mas2 × ruleta_x2 × reloj

carta_x2   = 2   si se activó la carta Puntuación x2,  si no 1
carta_mas2 = 1,5 si se activó la carta +2 respuestas,  si no 1
ruleta_x2  = 2   si la ruleta dio Doble puntaje en esta pregunta, si no 1
reloj      = 1 + segundos_restantes / 60 con la carta Contrarreloj, si no 1
Primero se aplica la reducción por comodines sobre el valor base y después los multiplicadores. Una respuesta incorrecta da 0.
Los puntos de cada pregunta se guardan con decimales (por ejemplo, 8,5). Solo el total final se redondea, de forma convencional: 0,5 sube. En Python hay que usar Decimal con ROUND_HALF_UP, porque round() redondea al par más cercano.

Ejemplo: en la pregunta 5 (base 200), usa 1 comodín, activó la carta x2 y responde con 30 s restantes: 200 × 0,85 × 2 × 1,5 = 510 puntos.

5. Modo Clásico

Usa el mismo banco de 20 preguntas y la misma progresión de dificultad, siempre con 4 opciones y sin ruleta ni cartas. Por eso no se usan las preguntas muy fáciles.

Cada acierto vale 10 puntos y cada error 0. El puntaje final queda entre 0 y 100.
Comodines disponibles: escudo, pista textual y pista visual, 1 unidad de cada uno por partida. Funcionan igual que en el Modo Comodines (sección 4.2): no se pueden desactivar y se pueden combinar, pero no afectan el puntaje. Un acierto siempre vale 10, se usen o no comodines.
Escudo y RF3: con el escudo la pregunta se sigue evaluando una sola vez. La opción fallada se bloquea en rojo, pero el acierto o el error se registra una única vez, cuando la pregunta termina.
Como los comodines no cambian el puntaje, 7 aciertos siempre dan exactamente 70 puntos, que es lo que esperan las pruebas P1–P7 y U1–U3.
6. Historial y clasificación
Cada partida terminada se guarda una sola vez en data/historial.json con: número consecutivo, alias, modo, aciertos, errores y puntaje.
El consecutivo sigue desde el último guardado, también al cerrar y abrir la aplicación.
La clasificación muestra las 5 mejores partidas de cada modo, de mayor a menor puntaje. En los empates va primero la de menor consecutivo, y un mismo alias puede aparecer varias veces.
Si no existe historial, la aplicación empieza vacía. Si el archivo no se puede leer o guardar, muestra un mensaje claro, no anuncia que guardó y no reemplaza el historial por uno vacío.
7. Estructura del proyecto (propuesta)
trivia/
├── app.py                  ← rutas Flask: conecta la web con la lógica
├── juego/
│   ├── modelos.py          ← Pregunta, Partida, PartidaComodines
│   ├── banco.py            ← carga y selección de preguntas por dificultad
│   └── historial.py        ← guardar y leer resultados, clasificación
├── data/
│   ├── preguntas.json
│   └── historial.json
├── static/                 ← css/, js/, img/ (pistas visuales)
├── templates/index.html
├── tests/test_partida.py   ← pruebas unitarias U1–U3 y extras
└── README.md
Interfaz (templates/, static/): muestra la información y recibe las acciones.
Lógica (juego/modelos.py): valida, evalúa y calcula el puntaje. Se puede probar sin abrir el navegador.
Datos (juego/historial.py, data/): carga y guarda sin perder partidas anteriores.
8. Instalación, ejecución y datos

Requisitos: Python 3.12 o superior y Git.

Instalación (una sola vez)
bash
git clone https://github.com/Buu1210/Marvel-Trivia.git
cd Marvel-Trivia
python -m venv venv

Activar el entorno virtual:

Sistema	Comando
Windows (PowerShell)	venv\Scripts\activate
Mac / Linux	source venv/bin/activate

Si PowerShell muestra "la ejecución de scripts está deshabilitada", ejecutar una vez Set-ExecutionPolicy -Scope CurrentUser RemoteSigned y volver a activar.

Con el entorno activo (la terminal muestra (venv)):

bash
pip install -r requirements.txt
Ejecutar la aplicación
bash
python app.py

Abrir http://127.0.0.1:5000 en el navegador. Para detener el servidor: Ctrl + C.

Ejecutar las pruebas
bash
pytest -v

Las pruebas usan archivos temporales, así que no modifican el historial real.

Ubicación de los datos
Archivo	Contenido
data/preguntas.json	Banco de 20 preguntas con opciones, pistas y respuestas extra.
static/img/	Imágenes de las pistas visuales (F01.png … M05.png).
data/historial.json	Partidas terminadas. Se crea automáticamente con la primera partida y no se sube a Git.
Para empezar con un historial vacío, basta con borrar data/historial.json.
Si el archivo está dañado, la aplicación muestra un mensaje de error y no lo sobrescribe, para que se pueda recuperar.
9. Pruebas (pendiente de ejecutar)
ID	Prueba	Esperado	Obtenido	¿Coincide?
P1	Alias vacío o con solo espacios	No inicia; pide un alias válido		
P2	Avanzar sin seleccionar; confirmar varias veces	No avanza; suma solo 10		
P3	7 correctas y 3 incorrectas	7 / 3 / 70; un solo registro		
P4	Nueva partida, todo incorrecto	0 puntos; la anterior se conserva		
P5	Partidas de 50, 90, 90, 20, 80, 100; reiniciar	100, 90, 90, 80, 50		
P6	Copia sin historial	Abre bien y guarda la primera partida		
P7	Fallo de lectura o guardado	Mensaje claro; no borra el historial		
U1	Respuesta correcta	+1 acierto, +10 puntos		
U2	Respuesta incorrecta	Sin cambios		
U3	La misma respuesta correcta dos veces	1 acierto, 10 puntos		

Prueba con un compañero: (pendiente: dificultad observada y mejora realizada)

10. Paradigma y estructuras (borrador)
Programación orientada a objetos: Pregunta y Partida agrupan datos y comportamiento. PartidaComodines extiende Partida con las reglas del modo especial.
Programación por eventos: la interfaz reacciona a los clics y a las teclas.
Estructuras:
Listas para las preguntas de la partida y el historial.
Diccionarios para agrupar el banco por dificultad y para los registros en JSON.
Contadores para los comodines y las cartas disponibles.
