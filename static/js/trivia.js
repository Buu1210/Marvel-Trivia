const portada = document.querySelector("#portada");
const usuario = document.querySelector("#usuario");
const alias = document.querySelector("#alias");
const iniciar = document.querySelector("#iniciar");
const botonTop = document.querySelector("#top");
const tablero = document.querySelector("#preguntas_clasico");
const tableroPreguntas = tablero.querySelector(".tablero");
const cartasPlus = document.querySelector("#cards_plus");
const aliasPartida = document.querySelector("#alias_partida");
const botonesModo = [
  document.querySelector("#clasico"),
  document.querySelector("#plus"),
];

const formulario = document.querySelector("#form_pregunta");
const enunciado = document.querySelector("#enunciado");
const opciones = document.querySelector("#opciones");
const progreso = document.querySelector("#progreso");
const mensaje = document.querySelector("#resultado_respuesta");
const confirmar = document.querySelector("#confirmar");
const siguiente = document.querySelector("#siguiente");
const estadoCartas = document.querySelector("#estado_cartas");
const botonesCarta = [...cartasPlus.querySelectorAll("[data-carta]")];
const botonIronMan = cartasPlus.querySelector('[data-comodin="ruleta"]');

const ventanaComodin = document.querySelector("#ventana_comodin");
const tituloComodin = document.querySelector("#titulo_comodin");
const mensajeComodin = document.querySelector("#mensaje_comodin");
const imagenComodin = document.querySelector("#imagen_comodin");
const ruletaComodin = document.querySelector("#ruleta_comodin");
const usarComodin = document.querySelector("#usar_comodin");

const historialPartida = document.querySelector("#historial_partida");
const tarjetasHistorial = document.querySelector("#tarjetas_historial");
const resumenHistorial = document.querySelector("#resumen_historial");
const paginaHistorial = document.querySelector("#pagina_historial");
const anteriorHistorial = document.querySelector("#historial_anterior");
const siguienteHistorial = document.querySelector("#historial_siguiente");
const salirHistorial = document.querySelector("#salir_historial");
const jugarDeNuevo = document.querySelector("#jugar_de_nuevo");

const panelRanking = document.querySelector(".ranking");
const listaRanking = document.querySelector("#lista_ranking");
const estadoRanking = document.querySelector("#estado_ranking");

// Modo Plus: sigue en modo demo (todo en el navegador, no se guarda).
// Modo Clásico: usa las rutas del servidor y la partida se guarda al terminar.
const urlBanco = "/api/preguntas-demo";

// Nombres de los comodines en el servidor.
const tiposComodinApi = {
  escudo: "escudo",
  texto: "pista_texto",
  imagen: "pista_visual",
};

async function llamarApi(ruta, datos = {}) {
  const respuesta = await fetch(ruta, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  return { ok: respuesta.ok, datos: cuerpo };
}

function esClasico() {
  return modoActual === "clasico";
}
const distribucion = [
  ["facil", 3],
  ["intermedia", 3],
  ["dificil", 3],
  ["muy_dificil", 1],
];

const dificultades = {
  facil: "Fácil",
  intermedia: "Intermedia",
  dificil: "Difícil",
  muy_dificil: "Muy difícil",
};

const nombresCartas = {
  reloj: "Contrarreloj",
  doble: "Puntuación x2",
  extras: "+2 respuestas",
};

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

const cartasActivas = new Set();
const cartasUsadas = new Set();
const respuestasHistorial = [];
const tarjetasPorPagina = 3;

let preguntasDemo = [];
let preguntaActual = null;
let totalPreguntas = 10;
let modoActual = "clasico";
let posicion = 0;
let aciertos = 0;
let totalPlus = 0;
let respondida = false;
let paginaActual = 0;

let usosComodines = { escudo: 1, texto: 1, imagen: 1 };
let comodinesTurno = 0;
let escudoActivo = false;
let premioRuleta = null;
let comodinActual = "";

let relojHasta = null;
let intervaloReloj = null;
let versionReloj = 0;
let consultaRanking = null;

iniciar.addEventListener("click", () => {
  portada.hidden = true;
  usuario.hidden = false;
  alias.focus();
});

botonesModo[0].addEventListener("click", () => mostrarPartida("clasico"));
botonesModo[1].addEventListener("click", () => mostrarPartida("plus"));

async function mostrarPartida(modo) {
  const nombre = alias.value.trim();

  if (nombre.length < 2 || nombre.length > 20) {
    alert("Escribe un alias de 2 a 20 caracteres.");
    alias.focus();
    return;
  }

  // El Modo Plus todavía no está conectado al servidor (MODOS_JUGABLES en app.py).
  if (modo === "plus") {
    alert("El Modo Plus todavía no está disponible. Por ahora puedes jugar el Modo Clásico.");
    return;
  }

  botonesModo.forEach((boton) => {
    boton.disabled = true;
  });

  let primeraPregunta = null;

  try {
    if (modo === "clasico") {
      const { ok, datos } = await llamarApi("/api/partida", {
        alias: nombre,
        modo: "clasico",
      });

      if (!ok) {
        alert(datos.error || "No se pudo iniciar la partida.");
        alias.focus();
        return;
      }

      primeraPregunta = datos.pregunta;
    } else {
      const respuesta = await fetch(urlBanco);
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

      const banco = await respuesta.json();

      preguntasDemo = distribucion.flatMap(([dificultad, cantidad]) => {
        const candidatas = banco.filter(
          (pregunta) => pregunta.dificultad === dificultad
        );

        if (candidatas.length < cantidad) {
          throw new Error(`Faltan preguntas de nivel ${dificultad}`);
        }

        return Array.from({ length: cantidad }, () => {
          const indice = Math.floor(Math.random() * candidatas.length);
          return candidatas.splice(indice, 1)[0];
        });
      });
    }
  } catch (error) {
    console.error("No se pudo cargar el banco de preguntas:", error);
    alert("No se pudieron cargar las preguntas.");
    return;
  } finally {
    botonesModo.forEach((boton) => {
      boton.disabled = false;
    });
  }

  modoActual = modo;
  posicion = 0;
  preguntaActual = modo === "clasico" ? primeraPregunta : preguntasDemo[0];
  totalPreguntas =
    modo === "clasico" ? primeraPregunta.total_preguntas : preguntasDemo.length;
  aciertos = 0;
  totalPlus = 0;
  paginaActual = 0;
  respuestasHistorial.length = 0;

  cartasUsadas.clear();
  usosComodines = { escudo: 1, texto: 1, imagen: 1 };
  premioRuleta = null;
  ruletaComodin.style.transform = "";

  aliasPartida.textContent = nombre;
  cartasPlus.hidden = modo !== "plus";
  usuario.hidden = true;
  tablero.hidden = false;
  tableroPreguntas.hidden = false;
  historialPartida.hidden = true;
  tableroPreguntas.append(panelRanking);

  prepararTurno();
  cargarRanking(modo);
}

function puntosBase() {
  return modoActual === "clasico"
    ? 10
    : [100, 200, 300, 400][Math.floor(posicion / 3)];
}

function prepararTurno() {
  detenerReloj();
  relojHasta = null;
  cartasActivas.clear();
  comodinesTurno = 0;

  mostrarPregunta();
  actualizarCartas();
  opciones.querySelector("input").focus();
}

function mostrarPregunta() {
  const pregunta = preguntaActual;

  respondida = false;
  escudoActivo = false;
  mensaje.textContent = "";
  formulario.hidden = false;
  confirmar.disabled = false;
  siguiente.hidden = true;
  siguiente.textContent =
    posicion === totalPreguntas - 1 ? "Ver resultados" : "Siguiente";

  enunciado.textContent = pregunta.enunciado;

  const unidad = modoActual === "clasico" ? "puntos" : "puntos base";
  progreso.textContent =
    `Pregunta ${posicion + 1} de ${totalPreguntas} · ` +
    `${dificultades[pregunta.dificultad]} · ${puntosBase()} ${unidad}`;

  opciones.replaceChildren();
  pregunta.opciones.forEach(agregarOpcion);
  mostrarEstadoCartas();
}

function agregarOpcion(texto, indice) {
  const etiqueta = document.createElement("label");
  const radio = document.createElement("input");

  radio.type = "radio";
  radio.name = "respuesta";
  radio.value = indice;
  radio.required = true;

  etiqueta.append(radio, texto);
  opciones.append(etiqueta);
}

function actualizarCartas() {
  botonesCarta.forEach((boton) => {
    const carta = boton.dataset.carta;

    boton.disabled =
      modoActual !== "plus" ||
      respondida ||
      cartasUsadas.has(carta) ||
      (carta === "extras" && preguntaActual?.extras?.length !== 2);

    boton.setAttribute("aria-pressed", cartasActivas.has(carta));
  });

  if (botonIronMan) {
    botonIronMan.disabled = respondida || premioRuleta !== null;
  }
}

botonesCarta.forEach((boton) => {
  boton.addEventListener("click", () => {
    if (boton.disabled) return;

    const carta = boton.dataset.carta;
    cartasActivas.add(carta);
    cartasUsadas.add(carta);

    if (carta === "extras") {
      const pregunta = preguntaActual;
      pregunta.extras.forEach((texto, indice) => {
        agregarOpcion(texto, pregunta.opciones.length + indice);
      });
    }

    if (carta === "reloj") iniciarReloj();

    actualizarCartas();
    mostrarEstadoCartas();
  });
});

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

function mostrarEstadoCartas() {
  estadoCartas.textContent = [...cartasActivas]
    .map((carta) => {
      if (carta !== "reloj") return nombresCartas[carta];

      const segundos = segundosRestantes();
      const multiplicador = (1 + segundos / 60).toFixed(2);
      return `${Math.ceil(segundos)} s · ×${multiplicador}`;
    })
    .join(" · ");
}

function iniciarReloj() {
  const version = ++versionReloj;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (version !== versionReloj || respondida) return;

      relojHasta = performance.now() + 60000;
      intervaloReloj = setInterval(() => {
        mostrarEstadoCartas();
        if (segundosRestantes() === 0) detenerReloj();
      }, 80);
    });
  });
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const seleccion = opciones.querySelector("input:checked");
  if (respondida || !seleccion || seleccion.disabled) return;

  if (esClasico()) {
    responderEnServidor(seleccion);
    return;
  }

  const pregunta = preguntaActual;
  const indiceCorrecto = Number(pregunta.correcta);
  const acertaste = Number(seleccion.value) === indiceCorrecto;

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
  actualizarCartas();

  respuestasHistorial.push({
    enunciado: pregunta.enunciado,
    correcta: pregunta.opciones[indiceCorrecto],
    elegida: seleccion.closest("label").textContent.trim(),
    acertaste,
  });

  if (acertaste) aciertos += 1;

  const factorReloj = cartasActivas.has("reloj")
    ? 1 + segundosRestantes() / 60
    : 1;
  const factorDoble = cartasActivas.has("doble") ? 2 : 1;
  const factorExtras = cartasActivas.has("extras") ? 1.5 : 1;
  const factorComodines = modoActual === "plus" ? 1 - 0.15 * comodinesTurno : 1;

  const puntos = acertaste
    ? puntosBase() * factorReloj * factorDoble * factorExtras * factorComodines
    : 0;

  if (modoActual === "plus") totalPlus += puntos;
  detenerReloj();

  const puntosVisibles = puntos.toLocaleString("es-CO", {
    maximumFractionDigits: 2,
  });

  mensaje.textContent = acertaste
    ? `¡Correcto! +${puntosVisibles} puntos.`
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

  if (esClasico()) {
    avanzarEnServidor();
    return;
  }

  posicion += 1;

  if (posicion < preguntasDemo.length) {
    preguntaActual = preguntasDemo[posicion];
    prepararTurno();
    return;
  }

  const puntajePlus = String(Math.round(totalPlus + 1e-9));
  mostrarResultado(aciertos, preguntasDemo.length - aciertos, puntajePlus, "");
});

function mostrarResultado(aciertosFinal, erroresFinal, puntajeFinal, aviso) {
  respondida = false;
  formulario.hidden = true;
  siguiente.hidden = true;
  estadoCartas.textContent = "";
  progreso.textContent = "Partida terminada";

  const resumen =
    `Aciertos: ${aciertosFinal} · Errores: ${erroresFinal} · ` +
    `Puntaje: ${puntajeFinal}` +
    (aviso ? ` · ${aviso}` : "");

  mensaje.textContent = resumen;
  resumenHistorial.textContent = resumen;
  paginaActual = 0;
  tableroPreguntas.hidden = true;
  cartasPlus.hidden = true;
  historialPartida.hidden = false;

  salirHistorial.parentElement.before(panelRanking);
  cargarRanking(modoActual);
  mostrarHistorial();
  jugarDeNuevo.focus();
}

async function responderEnServidor(seleccion) {
  confirmar.disabled = true;
  const { ok, datos } = await llamarApi("/api/responder", {
    opcion: Number(seleccion.value),
  });
  confirmar.disabled = false;

  if (!ok) {
    mensaje.textContent = datos.error || "No se pudo enviar la respuesta.";
    return;
  }

  // Escudo: el primer error no cuenta y se puede elegir otra opción.
  if (datos.segunda_oportunidad) {
    escudoActivo = false;
    seleccion.checked = false;
    seleccion.disabled = true;
    seleccion.closest("label").classList.add("respuesta_bloqueada");
    mensaje.textContent = "El escudo bloqueó el error. Elige otra respuesta.";
    opciones.querySelector("input:not(:disabled)")?.focus();
    return;
  }

  escudoActivo = false;
  respondida = true;
  aciertos = datos.aciertos;
  actualizarCartas();

  respuestasHistorial.push({
    enunciado: preguntaActual.enunciado,
    correcta: preguntaActual.opciones[datos.opcion_correcta],
    elegida: seleccion.closest("label").textContent.trim(),
    acertaste: datos.correcta,
  });

  mensaje.textContent = datos.correcta ? "¡Correcto! +10 puntos." : "Incorrecto.";

  confirmar.disabled = true;
  opciones.querySelectorAll("input").forEach((radio) => {
    radio.disabled = true;
  });

  siguiente.hidden = false;
  siguiente.focus();
}

async function avanzarEnServidor() {
  siguiente.disabled = true;
  const { ok, datos } = await llamarApi("/api/siguiente");
  siguiente.disabled = false;

  if (datos.pregunta) {
    preguntaActual = datos.pregunta;
    posicion = datos.pregunta.numero_actual - 1;
    prepararTurno();
    return;
  }

  if (datos.terminada) {
    // Si el guardado falló (P7), se avisa y no se dice que se guardó.
    const aviso = ok
      ? "Partida guardada."
      : `${datos.error || "No se pudo guardar la partida."} La partida no se guardó.`;
    mostrarResultado(datos.aciertos, datos.errores, `${datos.puntaje}/100`, aviso);
    return;
  }

  mensaje.textContent = datos.error || "No se pudo avanzar.";
}

function mostrarHistorial() {
  const totalPaginas = Math.ceil(respuestasHistorial.length / tarjetasPorPagina);
  const inicio = paginaActual * tarjetasPorPagina;
  const respuestas = respuestasHistorial.slice(inicio, inicio + tarjetasPorPagina);

  tarjetasHistorial.replaceChildren();

  respuestas.forEach((respuesta) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta_historial";

    const pregunta = document.createElement("h3");
    pregunta.textContent = respuesta.enunciado;

    const correcta = document.createElement("p");
    correcta.textContent = `Correcta: ${respuesta.correcta}`;

    const elegida = document.createElement("p");
    elegida.className = respuesta.acertaste ? "acierto" : "error";
    elegida.textContent = `Tu respuesta: ${respuesta.elegida}`;

    tarjeta.append(pregunta, correcta, elegida);
    tarjetasHistorial.append(tarjeta);
  });

  paginaHistorial.textContent = `${paginaActual + 1} / ${totalPaginas}`;
  anteriorHistorial.disabled = paginaActual === 0;
  siguienteHistorial.disabled = paginaActual + 1 >= totalPaginas;
}

anteriorHistorial.addEventListener("click", () => {
  if (anteriorHistorial.disabled) return;
  paginaActual -= 1;
  mostrarHistorial();
});

siguienteHistorial.addEventListener("click", () => {
  if (siguienteHistorial.disabled) return;
  paginaActual += 1;
  mostrarHistorial();
});

// RF7: volver a la pantalla del alias con el mismo nombre ya escrito.
// La nueva partida empieza desde cero y el historial guardado no se toca.
jugarDeNuevo.addEventListener("click", () => {
  consultaRanking?.abort();
  historialPartida.hidden = true;
  tablero.hidden = true;
  usuario.hidden = false;
  alias.focus();
  alias.select();
});

salirHistorial.addEventListener("click", () => {
  consultaRanking?.abort();
  historialPartida.hidden = true;
  tablero.hidden = true;
  portada.hidden = false;
  iniciar.focus();
});

function mostrarPremioRuleta() {
  mensajeComodin.textContent =
    `Ganaste: ${premioRuleta.nombre}.` + (premioRuleta.detalle || "");

  usarComodin.hidden = true;
  if (ventanaComodin.open) {
    ventanaComodin.querySelector(".cerrar_comodin").focus();
  }
}

function girarRuleta() {
  if (premioRuleta) return;

  const disponibles = posicion === totalPreguntas - 1
    ? premiosRuleta.slice(0, 3)
    : premiosRuleta;

  const elegido = disponibles[Math.floor(Math.random() * disponibles.length)];
  const sorteo = { nombre: elegido.nombre, girando: true };

  premioRuleta = sorteo;
  actualizarCartas();
  comodinesTurno += 1;
  usarComodin.disabled = true;
  mensajeComodin.textContent = "Girando…";

  const destino = `rotate(${360 * 4 + (360 - elegido.angulo)}deg)`;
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
      sorteo.detalle = ` Recibiste un uso adicional de ${vistasComodin[extra][0]}.`;
    }

    if (comodinActual === "ruleta") mostrarPremioRuleta();
  };
}

document.querySelectorAll("[data-comodin]").forEach((boton) => {
  boton.addEventListener("click", () => {
    if (boton.disabled || respondida || !preguntaActual) return;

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

    usarComodin.textContent =
      comodinActual === "ruleta" ? "Girar ruleta" : "Confirmar uso";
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

  const pregunta = preguntaActual;
  if (!pregunta || respondida || !(usosComodines[comodinActual] > 0)) return;

  if (esClasico()) {
    usarComodinEnServidor();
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

async function usarComodinEnServidor() {
  if (comodinActual === "escudo" && escudoActivo) return;

  usarComodin.disabled = true;
  const { ok, datos } = await llamarApi("/api/comodin", {
    tipo: tiposComodinApi[comodinActual],
  });
  usarComodin.disabled = false;

  if (!ok) {
    mensajeComodin.textContent = datos.error || "No se pudo usar el comodín.";
    usarComodin.hidden = true;
    return;
  }

  usosComodines[comodinActual] -= 1;

  if (comodinActual === "escudo") {
    escudoActivo = true;
    mensaje.textContent = "Escudo activado. Si fallas, tendrás otro intento.";
    ventanaComodin.close();
    return;
  }

  if (comodinActual === "texto") {
    mensajeComodin.textContent = datos.pista;
  } else {
    imagenComodin.src = `${imagenComodin.dataset.base}${datos.imagen}`;
    imagenComodin.alt = "Pista visual de la pregunta actual";
    imagenComodin.hidden = false;
    mensajeComodin.textContent = "";
  }

  usarComodin.hidden = true;
  ventanaComodin.querySelector(".cerrar_comodin").focus();
}

const ventanaTop = document.querySelector("#ventana_top");
const botonesTop = [...ventanaTop.querySelectorAll("[data-top-modo]")];

const rankingPartida = {
  titulo: document.querySelector("#titulo_ranking"),
  lista: listaRanking,
  estado: estadoRanking,
};

const rankingPortada = {
  titulo: document.querySelector("#titulo_top"),
  lista: document.querySelector("#lista_top"),
  estado: document.querySelector("#estado_top"),
};

async function cargarRanking(modo, vista = rankingPartida) {
  consultaRanking?.abort();

  const controlador = new AbortController();
  consultaRanking = controlador;

  const modoApi = modo === "plus" ? "comodines" : "clasico";
  const nombreModo = modo === "plus" ? "Plus" : "Clásico";
  const { titulo, lista, estado } = vista;

  titulo.textContent = `Top 5 · ${nombreModo}`;
  lista.replaceChildren();
  estado.textContent = "Cargando clasificación…";

  try {
    const respuesta = await fetch(`/api/clasificacion?modo=${modoApi}`, {
      signal: controlador.signal,
      cache: "no-store",
    });

    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

    const { partidas } = await respuesta.json();
    if (controlador.signal.aborted) return;

    const filas = partidas.map(({ alias, puntaje }, indice) => {
      const fila = document.createElement("li");
      fila.className = "ranking_fila";

      const posicion = document.createElement("span");
      posicion.className = "ranking_posicion";
      posicion.textContent = `${indice + 1}.`;

      const nombre = document.createElement("span");
      nombre.className = "ranking_alias";
      nombre.textContent = alias;

      const puntos = document.createElement("strong");
      puntos.className = "ranking_puntos";
      puntos.textContent = `${puntaje} pts`;

      fila.append(posicion, nombre, puntos);
      return fila;
    });

    lista.replaceChildren(...filas);
    estado.textContent = filas.length
      ? ""
      : "Aún no hay partidas guardadas en este modo.";
  } catch (error) {
    if (controlador.signal.aborted) return;

    console.error("Error al cargar la clasificación:", error);
    estado.textContent = "No se pudo cargar la clasificación.";
  }
}

function seleccionarModoTop(modo) {
  botonesTop.forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.dataset.topModo === modo);
  });

  cargarRanking(modo, rankingPortada);
}

botonTop.addEventListener("click", () => {
  ventanaTop.showModal();
  seleccionarModoTop("clasico");
  botonesTop[0].focus();
});

botonesTop.forEach((boton) => {
  boton.addEventListener("click", () => {
    seleccionarModoTop(boton.dataset.topModo);
  });
});

ventanaTop.addEventListener("close", () => {
  consultaRanking?.abort();
  botonTop.focus();
});