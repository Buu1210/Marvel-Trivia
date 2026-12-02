const portada = document.querySelector("#portada");
const usuario = document.querySelector("#usuario");
const alias = document.querySelector("#alias");
const tablero = document.querySelector("#preguntas_clasico");
const cartasPlus = document.querySelector("#cards_plus");
const aliasPartida = document.querySelector("#alias_partida");

const preguntasDemo = JSON.parse(
  document.querySelector("#preguntas_demo").textContent
);

const formulario = document.querySelector("#form_pregunta");
const enunciado = document.querySelector("#enunciado");
const opciones = document.querySelector("#opciones");
const progreso = document.querySelector("#progreso");
const mensaje = document.querySelector("#resultado_respuesta");
const confirmar = document.querySelector("#confirmar");
const siguiente = document.querySelector("#siguiente");

const dificultades = {
  facil: "Fácil",
  intermedia: "Intermedia",
  dificil: "Difícil",
  muy_dificil: "Muy difícil",
};

let posicion = 0;
let aciertos = 0;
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

  modoActual = modo;
  posicion = 0;
  aciertos = 0;

  aliasPartida.textContent = nombre;
  cartasPlus.hidden = modo !== "plus";
  usuario.hidden = true;
  tablero.hidden = false;
  formulario.hidden = false;

  mostrarPregunta();
}

function mostrarPregunta() {
  const pregunta = preguntasDemo[posicion];

  respondida = false;
  mensaje.textContent = "";
  confirmar.disabled = modoActual !== "clasico";
  siguiente.hidden = true;
  siguiente.textContent =
    posicion === preguntasDemo.length - 1 ? "Ver resultados" : "Siguiente";

  enunciado.textContent = pregunta.enunciado;
  progreso.textContent =
    `Pregunta ${posicion + 1} de ${preguntasDemo.length} · ` +
    dificultades[pregunta.dificultad];

  if (modoActual === "clasico") {
    progreso.textContent += " · 10 puntos";
  }

  opciones.replaceChildren();

  pregunta.opciones.forEach((texto, indice) => {
    const etiqueta = document.createElement("label");
    const radio = document.createElement("input");

    radio.type = "radio";
    radio.name = "respuesta";
    radio.value = indice;
    radio.required = true;

    etiqueta.append(radio, texto);
    opciones.append(etiqueta);
  });
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const seleccion = opciones.querySelector("input:checked");

  if (modoActual !== "clasico" || respondida || !seleccion) {
    return;
  }

  respondida = true;
  const pregunta = preguntasDemo[posicion];
  const acertaste = Number(seleccion.value) === pregunta.correcta;

  if (acertaste) {
    aciertos += 1;
  }

  mensaje.textContent = acertaste ? "¡Correcto! +10 puntos." : "Incorrecto.";
  confirmar.disabled = true;

  opciones.querySelectorAll("input").forEach((radio) => {
    radio.disabled = true;
  });

  siguiente.hidden = false;
  siguiente.focus();
});

siguiente.addEventListener("click", () => {
  if (!respondida) {
    return;
  }

  posicion += 1;

  if (posicion < preguntasDemo.length) {
    mostrarPregunta();
    opciones.querySelector("input").focus();
    return;
  }

  respondida = false;
  formulario.hidden = true;
  siguiente.hidden = true;
  progreso.textContent = "Partida terminada";
  mensaje.textContent =
    `Aciertos: ${aciertos} · Errores: ${preguntasDemo.length - aciertos} · ` +
    `Puntaje: ${aciertos * 10}/${preguntasDemo.length * 10}`;
});