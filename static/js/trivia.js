const portada = document.querySelector("#portada");
const usuario = document.querySelector("#usuario");
const alias = document.querySelector("#alias");
const tablero = document.querySelector("#preguntas_clasico");
const cartasPlus = document.querySelector("#cards_plus");
const aliasPartida = document.querySelector("#alias_partida");

const bancoDemo = [
  {
    "id": "F01",
    "dificultad": "facil",
    "enunciado": "¿Cuál de estos superhéroes hace parte de Marvel?",
    "opciones": [
      "Batman",
      "Profesor Súper O",
      "Aquaman",
      "Spider-Man"
    ],
    "correcta": 3,
    "extras": [
      "Flash",
      "Sevichica"
    ],
    "pista_texto": "Un gran poder conlleva una gran responsabilidad.",
    "pista_imagen": "img/F01.png"
  },
  {
    "id": "F02",
    "dificultad": "facil",
    "enunciado": "¿Cuántos ojos tiene Ojo de Halcón?",
    "opciones": [
      "Un solo ojo, y de halcón",
      "Dos ojos normales",
      "Dos ojos: uno de halcón y otro normal",
      "Dos ojos, y los dos son de halcón"
    ],
    "correcta": 1,
    "extras": [
      "Un ojo normal y otro biónico",
      "Dos ojos normales, pero de diferente color"
    ],
    "pista_texto": "Es un humano sin modificaciones.",
    "pista_imagen": "img/F02.png"
  },
  {
    "id": "F03",
    "dificultad": "facil",
    "enunciado": "¿Quién es el villano más icónico del Capitán América?",
    "opciones": [
      "Red Skull",
      "Soldado del Invierno",
      "Barón Zemo",
      "Spider-Man"
    ],
    "correcta": 0,
    "extras": [
      "Cíclope",
      "Abelardo"
    ],
    "pista_texto": "Está al mando de Hydra.",
    "pista_imagen": "img/F03.png"
  },
  {
    "id": "F04",
    "dificultad": "facil",
    "enunciado": "¿Cuál de estos no es un mutante?",
    "opciones": [
      "Coloso",
      "Cíclope",
      "Deadpool",
      "Wolverine"
    ],
    "correcta": 2,
    "extras": [
      "Tormenta",
      "Darwin"
    ],
    "pista_texto": "Cáncer.",
    "pista_imagen": "img/F04.png"
  },
  {
    "id": "F05",
    "dificultad": "facil",
    "enunciado": "¿Cuál de estos personajes no posee ningún superpoder?",
    "opciones": [
      "Viuda Negra",
      "Capitán América",
      "Nick Fury",
      "Thor"
    ],
    "correcta": 2,
    "extras": [
      "Hulk",
      "La Cosa"
    ],
    "pista_texto": "Es el espía: sus secretos tienen secretos.",
    "pista_imagen": "img/F05.png"
  },
  {
    "id": "I01",
    "dificultad": "intermedia",
    "enunciado": "¿Cuántos personajes en el UCM son dignos de levantar el martillo de Thor?",
    "opciones": [
      "4",
      "2",
      "1",
      "5"
    ],
    "correcta": 0,
    "extras": [
      "0",
      "3"
    ],
    "pista_texto": "Además de Thor, existen otros personajes dignos de levantarlo.",
    "pista_imagen": "img/I01.png"
  },
  {
    "id": "I02",
    "dificultad": "intermedia",
    "enunciado": "¿Cuál fue la primera aparición del simbionte en el cine?",
    "opciones": [
      "Venom",
      "Spider-Man 3",
      "Los Vengadores",
      "Doctor Strange"
    ],
    "correcta": 1,
    "extras": [
      "Spider-Man: Sin camino a casa",
      "Spider-Man 2"
    ],
    "pista_texto": "Tobey Maguire protagonizó la película.",
    "pista_imagen": "img/I02.png"
  },
  {
    "id": "I03",
    "dificultad": "intermedia",
    "enunciado": "¿Cuál es la debilidad de Mr. Fantástico?",
    "opciones": [
      "Frío",
      "Calor",
      "Luz",
      "Amor"
    ],
    "correcta": 0,
    "extras": [
      "Radiación",
      "Thor"
    ],
    "pista_texto": "Dependiendo de la variación energética, la goma pierde sus capacidades elásticas.",
    "pista_imagen": "img/I03.png"
  },
  {
    "id": "I04",
    "dificultad": "intermedia",
    "enunciado": "¿Qué nombre adquiere Ojo de Halcón después de los sucesos de Infinity War?",
    "opciones": [
      "Legolas",
      "Deatheye",
      "Nighthawk",
      "Ronin"
    ],
    "correcta": 3,
    "extras": [
      "Supersoldado",
      "Demacia"
    ],
    "pista_texto": "Asia.",
    "pista_imagen": "img/I04.png"
  },
  {
    "id": "I05",
    "dificultad": "intermedia",
    "enunciado": "En Días del futuro pasado, ¿quién elimina a los X-Men?",
    "opciones": [
      "Los Centinelas",
      "El Gobierno",
      "Galactus",
      "Juggernaut"
    ],
    "correcta": 0,
    "extras": [
      "Void",
      "Silver Surfer"
    ],
    "pista_texto": "Son robots creados para cazar mutantes.",
    "pista_imagen": "img/I05.png"
  },
  {
    "id": "D01",
    "dificultad": "dificil",
    "enunciado": "¿Cómo se llama la contraparte de Sentry?",
    "opciones": [
      "Sun",
      "Galaxy",
      "Devorador",
      "Void"
    ],
    "correcta": 3,
    "extras": [
      "Xin",
      "Loki"
    ],
    "pista_texto": "Su estado de ánimo puede oscurecer sus intenciones.",
    "pista_imagen": "img/D01.png"
  },
  {
    "id": "D02",
    "dificultad": "dificil",
    "enunciado": "¿En qué armadura de Iron Man se implementó por primera vez la nanotecnología?",
    "opciones": [
      "Iron-Spider",
      "Mark I",
      "Iron Mark II",
      "Iron Man MK L"
    ],
    "correcta": 3,
    "extras": [
      "Mark II",
      "Iron Man X"
    ],
    "pista_texto": "III = 3, 50 = L.",
    "pista_imagen": "img/D02.png"
  },
  {
    "id": "D03",
    "dificultad": "dificil",
    "enunciado": "¿Quién forjó el Mjolnir?",
    "opciones": [
      "Eitri, Brok y Buri",
      "Eitri y Brok",
      "Los enanos ancianos",
      "Buri, Brok y Zygarde"
    ],
    "correcta": 0,
    "extras": [
      "Odín",
      "Nació de una estrella"
    ],
    "pista_texto": "Tres enanos forjaron el martillo a partir del molde de una estrella.",
    "pista_imagen": "img/D03.png"
  },
  {
    "id": "D04",
    "dificultad": "dificil",
    "enunciado": "¿Cuál de estos superhéroes tuvo primero su propio cómic?",
    "opciones": [
      "Daredevil",
      "Iron Man",
      "Capitán América",
      "Hulk"
    ],
    "correcta": 2,
    "extras": [
      "Spider-Man",
      "Thor"
    ],
    "pista_texto": "Vengadores Unidos.",
    "pista_imagen": "img/D04.png"
  },
  {
    "id": "D05",
    "dificultad": "dificil",
    "enunciado": "¿Cuál es el planeta natal de Star-Lord y Drax?",
    "opciones": [
      "Kylox",
      "Marte",
      "Star-Lord nació en la Tierra y Drax en Marte",
      "Star-Lord nació en la Tierra y Drax en Kylos"
    ],
    "correcta": 3,
    "extras": [
      "Ambos nacieron en Venus",
      "Star-Lord nació en una estrella y Drax en la Tierra"
    ],
    "pista_texto": "Definitivamente, uno de ellos nació fuera del sistema solar.",
    "pista_imagen": "img/D05.png"
  },
  {
    "id": "M01",
    "dificultad": "muy_dificil",
    "enunciado": "¿Qué número tenía Rocket cuando era un experimento del Alto Evolucionador?",
    "opciones": [
      "R2D2",
      "11",
      "89P13",
      "N238"
    ],
    "correcta": 2,
    "extras": [
      "°88",
      "VR239"
    ],
    "pista_texto": "Fue el octogésimo noveno experimento.",
    "pista_imagen": "img/M01.png"
  },
  {
    "id": "M02",
    "dificultad": "muy_dificil",
    "enunciado": "¿De qué dimensión proviene Dormammu?",
    "opciones": [
      "Dimensión Espejo",
      "Dimensión Distorsión",
      "Dimensión Vacía",
      "Dimensión Oscura"
    ],
    "correcta": 3,
    "extras": [
      "Dimensión I",
      "Dimensión Eterna"
    ],
    "pista_texto": "El tiempo funciona diferente y predomina una vaga presencia de luz.",
    "pista_imagen": "img/M02.png"
  },
  {
    "id": "M03",
    "dificultad": "muy_dificil",
    "enunciado": "¿Cómo se llama la inteligencia artificial que crea Tony Stark junto a Bruce Banner?",
    "opciones": [
      "J.A.R.V.I.S.",
      "F.R.I.D.A.Y.",
      "Ultrón",
      "E.D.I.T.H."
    ],
    "correcta": 2,
    "extras": [
      "KAREN",
      "VIERNES"
    ],
    "pista_texto": "Fue el villano principal de una película.",
    "pista_imagen": "img/M03.png"
  },
  {
    "id": "M04",
    "dificultad": "muy_dificil",
    "enunciado": "En Civil War, ¿cómo se llama el tratado internacional que obliga a los superhéroes a someterse al control de la ONU?",
    "opciones": [
      "Tratado de Washington",
      "Tratado de Bahamas",
      "Tratado de Polonia",
      "Tratado de Sokovia"
    ],
    "correcta": 3,
    "extras": [
      "Tratado de Doom",
      "Tratado de Río"
    ],
    "pista_texto": "Hace referencia a un país ficticio.",
    "pista_imagen": "img/M04.png"
  },
  {
    "id": "M05",
    "dificultad": "muy_dificil",
    "enunciado": "¿En qué año se fundó SHIELD?",
    "opciones": [
      "1949",
      "2000",
      "2026",
      "1830"
    ],
    "correcta": 0,
    "extras": [
      "2100",
      "1995"
    ],
    "pista_texto": "Fue fundada años después de la Segunda Guerra Mundial.",
    "pista_imagen": "img/M05.png"
  }
];
let preguntasDemo = [];

const formulario = document.querySelector("#form_pregunta");
const enunciado = document.querySelector("#enunciado");
const opciones = document.querySelector("#opciones");
const progreso = document.querySelector("#progreso");
const mensaje = document.querySelector("#resultado_respuesta");
const confirmar = document.querySelector("#confirmar");
const siguiente = document.querySelector("#siguiente");
const estadoCartas = document.querySelector("#estado_cartas");
const mostrarTurno = document.querySelector("#mostrar_turno");
const botonesCarta = [...cartasPlus.querySelectorAll("[data-carta]")];

const nombresCartas = {
  reloj: "Contrarreloj",
  doble: "Puntuación x2",
  extras: "+2 respuestas",
};

const cartasPreparadas = new Set();
const cartasUsadas = new Set();
let comodinesTurno = 0;
let faseCartas = false;
let totalPlus = 0;
let relojHasta = null;
let intervaloReloj = null;
let versionReloj = 0;

const dificultades = {
  facil: "Fácil",
  intermedia: "Intermedia",
  dificil: "Difícil",
  muy_dificil: "Muy difícil",
};

let posicion = 0;
let aciertos = 0;
let usosComodines = { escudo: 1, texto: 1, imagen: 1 };
let escudoActivo = false;
let premioRuleta = null;
let respondida = false;
let modoActual = "clasico";

document.querySelector("#iniciar").addEventListener("click", () => {
  portada.hidden = true;
  usuario.hidden = false;
  alias.focus();
});

document.querySelector("#clasico").addEventListener("click", () => {
  mostrarPartida("clasico");
});

document.querySelector("#plus").addEventListener("click", () => {
  mostrarPartida("plus");
});

function mostrarPartida(modo) {
  const nombre = alias.value.trim();

  if (nombre.length < 2 || nombre.length > 20) {
    alert("Escribe un alias de 2 a 20 caracteres.");
    alias.focus();
    return;
  }

  const distribucion = [
    ["facil", 3],
    ["intermedia", 3],
    ["dificil", 3],
    ["muy_dificil", 1],
  ];
  preguntasDemo = distribucion.flatMap(([dificultad, cantidad]) => {
    const candidatas = bancoDemo.filter((pregunta) => pregunta.dificultad === dificultad);
    return Array.from({ length: cantidad }, () => {
      const indice = Math.floor(Math.random() * candidatas.length);
      return candidatas.splice(indice, 1)[0];
    });
  });

  modoActual = modo;
  posicion = 0;
  aciertos = 0;
  totalPlus = 0;
  cartasPreparadas.clear();
  cartasUsadas.clear();
  usosComodines = { escudo: 1, texto: 1, imagen: 1 };
  premioRuleta = null;
  ruletaComodin.style.transform = "";

  aliasPartida.textContent = nombre;
  cartasPlus.hidden = modo !== "plus";

  usuario.hidden = true;
  tablero.hidden = false;
  formulario.hidden = false;

  prepararTurno();
}

function puntosBase() {
  return modoActual === "clasico"
    ? 10
    : [100, 200, 300, 400][Math.floor(posicion / 3)];
}

function detenerReloj() {
  versionReloj += 1;
  clearInterval(intervaloReloj);
  intervaloReloj = null;
}

function segundosRestantes() {
  return relojHasta === null
    ? 60
    : Math.max(0, (relojHasta - performance.now()) / 1000);
}

function actualizarCartas() {
  botonesCarta.forEach((boton) => {
    const carta = boton.dataset.carta;

    boton.disabled =
      !faseCartas ||
      cartasUsadas.has(carta) ||
      (carta === "extras" && preguntasDemo[posicion]?.extras?.length !== 2);

    boton.setAttribute("aria-pressed", cartasPreparadas.has(carta));
  });
}

function prepararTurno() {
  faseCartas = modoActual === "plus";
  cartasPreparadas.clear();
  comodinesTurno = 0;
  relojHasta = null;
  actualizarCartas();
  mostrarTurno.hidden = !faseCartas;

  if (faseCartas) {
    formulario.hidden = true;
    siguiente.hidden = true;
    mensaje.textContent = "";
    progreso.textContent = `Pregunta ${posicion + 1} de ${preguntasDemo.length}`;
    estadoCartas.textContent = "Elige tus cartas o muestra la pregunta.";
    mostrarTurno.focus();
    return;
  }

  mostrarPregunta();
  opciones.querySelector("input").focus();
}

botonesCarta.forEach((boton) => {
  boton.addEventListener("click", () => {
    if (boton.disabled) return;

    const carta = boton.dataset.carta;

    if (cartasPreparadas.has(carta)) {
      cartasPreparadas.delete(carta);
    } else {
      cartasPreparadas.add(carta);
    }

    actualizarCartas();
    estadoCartas.textContent =
      [...cartasPreparadas].map((id) => nombresCartas[id]).join(" · ") ||
      "Elige tus cartas o muestra la pregunta.";
  });
});

mostrarTurno.addEventListener("click", () => {
  if (!faseCartas) return;

  faseCartas = false;
  mostrarTurno.hidden = true;
  cartasPreparadas.forEach((carta) => cartasUsadas.add(carta));
  actualizarCartas();
  mostrarPregunta();
  opciones.querySelector("input").focus();
});

function mostrarPregunta() {
  const pregunta = preguntasDemo[posicion];

  respondida = false;
  escudoActivo = false;
  mensaje.textContent = "";
  formulario.hidden = false;
  confirmar.disabled = false;
  siguiente.hidden = true;
  siguiente.textContent =
    posicion === preguntasDemo.length - 1 ? "Ver resultados" : "Siguiente";

  enunciado.textContent = pregunta.enunciado;
  progreso.textContent =
    `Pregunta ${posicion + 1} de ${preguntasDemo.length} · ` +
    dificultades[pregunta.dificultad];

  progreso.textContent +=
    " · " + puntosBase() + (modoActual === "clasico" ? " puntos" : " puntos base");

  estadoCartas.textContent = [...cartasPreparadas]
    .map((id) => nombresCartas[id])
    .join(" · ");

  opciones.replaceChildren();

  const lista = cartasPreparadas.has("extras")
    ? [...pregunta.opciones, ...pregunta.extras]
    : pregunta.opciones;

  lista.forEach((texto, indice) => {
    const etiqueta = document.createElement("label");
    const radio = document.createElement("input");

    radio.type = "radio";
    radio.name = "respuesta";
    radio.value = indice;
    radio.required = true;

    etiqueta.append(radio, texto);
    opciones.append(etiqueta);
  });

  if (cartasPreparadas.has("reloj")) {
    const version = ++versionReloj;

    const actualizar = () => {
      const segundos = segundosRestantes();
      estadoCartas.textContent =
        Math.ceil(segundos) + " s · ×" + (1 + segundos / 60).toFixed(2);

      if (segundos === 0) detenerReloj();
    };

    actualizar();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (version !== versionReloj || respondida) return;

        relojHasta = performance.now() + 60000;
        intervaloReloj = setInterval(actualizar, 80);
      });
    });
  }
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const seleccion = opciones.querySelector("input:checked");

  if (faseCartas || respondida || !seleccion || seleccion.disabled) {
    return;
  }

  const pregunta = preguntasDemo[posicion];
  const acertaste = Number(seleccion.value) === Number(pregunta.correcta);

  if (escudoActivo) {
    escudoActivo = false;

    if (!acertaste) {
      seleccion.checked = false;
      seleccion.disabled = true;
      seleccion.closest("label").classList.add("respuesta_bloqueada");
      mensaje.textContent = "El escudo bloqueó el error. Elige otra respuesta.";
      opciones.querySelector("input:not(:disabled)").focus();
      return;
    }
  }

  respondida = true;

  if (acertaste) {
    aciertos += 1;
  }

  const factorReloj = cartasPreparadas.has("reloj")
    ? 1 + segundosRestantes() / 60
    : 1;
  const factorDoble = cartasPreparadas.has("doble") ? 2 : 1;
  const factorExtras = cartasPreparadas.has("extras") ? 1.5 : 1;
  const factorComodines = modoActual === "plus" ? 1 - 0.15 * comodinesTurno : 1;

  const puntos = acertaste
    ? puntosBase() * factorReloj * factorDoble * factorExtras * factorComodines
    : 0;

  if (modoActual === "plus") totalPlus += puntos;

  detenerReloj();

  mensaje.textContent = acertaste
    ? "¡Correcto! +" + puntos.toLocaleString("es-CO", { maximumFractionDigits: 2 }) + " puntos."
    : "Incorrecto.";

  confirmar.disabled = true;

  opciones.querySelectorAll("input").forEach((radio) => {
    radio.disabled = true;
  });

  siguiente.hidden = false;
  siguiente.focus();
});

siguiente.addEventListener("click", () => {
  if (!respondida) return;

  posicion += 1;

  if (posicion < preguntasDemo.length) {
    prepararTurno();
    return;
  }

  respondida = false;
  formulario.hidden = true;
  siguiente.hidden = true;
  estadoCartas.textContent = "";
  progreso.textContent = "Partida terminada";

  const puntajeFinal = modoActual === "clasico"
    ? (aciertos * 10) + "/" + (preguntasDemo.length * 10)
    : String(Math.round(totalPlus + 1e-9));

  mensaje.textContent =
    `Aciertos: ${aciertos} · Errores: ${preguntasDemo.length - aciertos} · ` +
    `Puntaje: ${puntajeFinal}`;
});

const ventanaComodin = document.querySelector("#ventana_comodin");
const tituloComodin = document.querySelector("#titulo_comodin");
const mensajeComodin = document.querySelector("#mensaje_comodin");
const imagenComodin = document.querySelector("#imagen_comodin");
const ruletaComodin = document.querySelector("#ruleta_comodin");
const usarComodin = document.querySelector("#usar_comodin");

const vistasComodin = {
  ruleta: ["Ruleta", "Estos son los premios que puedes obtener."],
  escudo: ["Respuesta escudo", "Si fallas, podrás elegir otra respuesta."],
  texto: ["Pista textual", "Confirma para ver la pista de esta pregunta."],
  imagen: ["Pista ilustrativa", "Confirma para ver la imagen de esta pregunta."],
};

const premiosRuleta = [
  { nombre: "Vida extra", angulo: 315 },
  { nombre: "Doble puntaje", angulo: 45 },
  { nombre: "Comodín extra", angulo: 225 },
  { nombre: "Bajar dificultad", angulo: 135 },
];

let comodinActual = "";

function mostrarPremioRuleta() {
  mensajeComodin.textContent =
    "Ganaste: " + premioRuleta.nombre + "." + (premioRuleta.detalle || "");

  usarComodin.hidden = true;

  if (ventanaComodin.open) {
    ventanaComodin.querySelector(".cerrar_comodin").focus();
  }
}

function girarRuleta() {
  if (premioRuleta) return;

  const disponibles = posicion === preguntasDemo.length - 1
    ? premiosRuleta.slice(0, 3)
    : premiosRuleta;

  const elegido = disponibles[Math.floor(Math.random() * disponibles.length)];
  const sorteo = { nombre: elegido.nombre, girando: true };

  premioRuleta = sorteo;
  comodinesTurno += 1;
  usarComodin.disabled = true;
  mensajeComodin.textContent = "Girando…";

  const giro = 360 * 4 + (360 - elegido.angulo);
  const destino = `rotate(${giro}deg)`;
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const animacion = ruletaComodin.animate(
    [{ transform: "rotate(0deg)" }, { transform: destino }],
    {
      duration: reducirMovimiento ? 0 : 1900,
      easing: "cubic-bezier(.15,.7,.2,1)",
    }
  );

  animacion.onfinish = () => {
    if (premioRuleta !== sorteo) return;

    ruletaComodin.style.transform = destino;
    sorteo.girando = false;

    if (elegido.nombre === "Comodín extra") {
      const tipos = Object.keys(usosComodines);
      const extra = tipos[Math.floor(Math.random() * tipos.length)];

      usosComodines[extra] += 1;
      sorteo.detalle = " Recibiste un uso adicional de " + vistasComodin[extra][0] + ".";
    }

    if (comodinActual === "ruleta") mostrarPremioRuleta();
  };
}

document.querySelectorAll("[data-comodin]").forEach((boton) => {
  boton.addEventListener("click", () => {
    if (faseCartas || respondida || !preguntasDemo[posicion]) return;

    comodinActual = boton.dataset.comodin;
    const [titulo, descripcion] = vistasComodin[comodinActual];

    tituloComodin.textContent = titulo;
    mensajeComodin.textContent = descripcion;
    ruletaComodin.hidden = comodinActual !== "ruleta";
    imagenComodin.hidden = comodinActual !== "escudo";

    if (comodinActual === "escudo") {
      imagenComodin.src = `${imagenComodin.dataset.base}icons/shield.png`;
      imagenComodin.alt = "Escudo del Capitán América";
    }

    usarComodin.textContent = comodinActual === "ruleta"
      ? "Girar ruleta"
      : "Confirmar uso";

    usarComodin.disabled = false;
    usarComodin.hidden = false;

    if (comodinActual === "ruleta" && premioRuleta) {
      if (premioRuleta.girando) {
        mensajeComodin.textContent = "Girando…";
        usarComodin.disabled = true;
      } else {
        mostrarPremioRuleta();
      }
    } else if (comodinActual === "escudo" && escudoActivo) {
      mensajeComodin.textContent = "El escudo está activo en esta pregunta.";
      usarComodin.hidden = true;
    } else if (usosComodines[comodinActual] === 0) {
      mensajeComodin.textContent = "Ya usaste este comodín en esta partida.";
      usarComodin.hidden = true;
    }

    ventanaComodin.showModal();
  });
});

usarComodin.addEventListener("click", () => {
  if (comodinActual === "ruleta") {
    girarRuleta();
    return;
  }

  const pregunta = preguntasDemo[posicion];

  if (!pregunta || faseCartas || respondida || !(usosComodines[comodinActual] > 0)) {
    return;
  }

  if (comodinActual === "escudo") {
    if (escudoActivo) return;

    usosComodines.escudo -= 1;
    comodinesTurno += 1;
    escudoActivo = true;
    mensaje.textContent = "Escudo activado. Si fallas, tendrás otro intento.";
    ventanaComodin.close();
    return;
  }

  if (comodinActual === "texto") {
    if (pregunta.pista_texto) {
      usosComodines.texto -= 1;
      comodinesTurno += 1;
    }

    mensajeComodin.textContent = pregunta.pista_texto || "Pista no disponible.";
  } else if (pregunta.pista_imagen) {
    usosComodines.imagen -= 1;
    comodinesTurno += 1;
    imagenComodin.src = `${imagenComodin.dataset.base}${pregunta.pista_imagen}`;
    imagenComodin.alt = "Pista visual de la pregunta actual";
    imagenComodin.hidden = false;
    mensajeComodin.textContent = "";
  } else {
    mensajeComodin.textContent = "Pista visual no disponible.";
  }

  usarComodin.hidden = true;
  ventanaComodin.querySelector(".cerrar_comodin").focus();
});