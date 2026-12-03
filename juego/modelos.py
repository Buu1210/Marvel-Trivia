
"""Entidades del dominio: Pregunta y Partida, y la validación del alias."""

ALIAS_MINIMO = 2
ALIAS_MAXIMO = 20

# Tipos de comodines permitidos en el Modo Clásico.
TIPOS_COMODINES = ("escudo", "pista_texto", "pista_visual")


def validar_alias(texto):
    """Valida el alias y elimina espacios al inicio y al final.

    El alias debe tener entre 2 y 20 caracteres (RF1).
    """
    if not isinstance(texto, str):
        raise ValueError("Escribe un alias para iniciar la partida.")

    alias = texto.strip()

    if not alias:
        raise ValueError("Escribe un alias para iniciar la partida.")

    if not ALIAS_MINIMO <= len(alias) <= ALIAS_MAXIMO:
        raise ValueError(
            f"El alias debe tener entre {ALIAS_MINIMO} y "
            f"{ALIAS_MAXIMO} caracteres."
        )

    return alias


class Pregunta:
    """Representa una pregunta del banco con cuatro opciones."""

    def __init__(
        self,
        id,
        dificultad,
        enunciado,
        opciones,
        correcta,
        extras,
        pista_texto,
        pista_imagen
    ):
        if not isinstance(opciones, list) or len(opciones) != 4:
            raise ValueError(
                f"La pregunta {id} debe tener exactamente 4 opciones."
            )

        if (
            isinstance(correcta, bool)
            or not isinstance(correcta, int)
            or not 0 <= correcta < len(opciones)
        ):
            raise ValueError(
                f"La pregunta {id} tiene una respuesta correcta inválida."
            )

        self.id = id
        self.dificultad = dificultad
        self.enunciado = enunciado
        self.opciones = opciones
        self.correcta = correcta
        self.extras = extras
        self.pista_texto = pista_texto
        self.pista_imagen = pista_imagen

    @classmethod
    def desde_dict(cls, datos):
        """Crea una Pregunta a partir de un diccionario JSON."""
        return cls(**datos)

    def es_correcta(self, indice):
        """Comprueba si el índice seleccionado es el correcto."""
        return indice == self.correcta


class Partida:
    """Controla el desarrollo de una partida del Modo Clásico."""

    def __init__(self, alias, preguntas):
        """Inicializa una partida con el alias y las 10 preguntas."""

        self.alias = validar_alias(alias)

        if not isinstance(preguntas, (list, tuple)) or len(preguntas) != 10:
            raise ValueError(
                "La partida debe contener exactamente 10 preguntas."
            )

        if not all(isinstance(p, Pregunta) for p in preguntas):
            raise ValueError(
                "Todas las preguntas deben ser objetos de tipo Pregunta."
            )

        self.preguntas = list(preguntas)

        # Estado general de la partida.
        self.numero_actual = 1
        self.aciertos = 0
        self.errores = 0
        self.terminada = False
        self.guardada = False

        # Control de respuestas de la pregunta actual.
        self._respondida = False
        self._resultado_actual = None
        self._opciones_bloqueadas = set()

        # Control del comodín escudo.
        self._escudo_activo = False

        # Los tres comodines están disponibles al comenzar.
        self.comodines_disponibles = {
            "escudo": True,
            "pista_texto": True,
            "pista_visual": True
        }

    @property
    def puntaje(self):
        """Calcula el puntaje: 10 puntos por cada acierto."""
        return self.aciertos * 10

    def pregunta_actual(self):
        """Devuelve el objeto Pregunta que corresponde responder."""

        if self.terminada:
            raise ValueError("La partida ya ha terminado.")

        return self.preguntas[self.numero_actual - 1]

    def responder(self, indice):
        """Evalúa una respuesta sin avanzar a la siguiente pregunta.

        Si el escudo está activo y el primer intento es incorrecto,
        concede una segunda oportunidad sin contabilizar el error.
        """

        if self.terminada:
            raise ValueError("La partida ya ha terminado.")

        # Validar que el índice sea un entero entre 0 y 3.
        if (
            isinstance(indice, bool)
            or not isinstance(indice, int)
            or not 0 <= indice <= 3
        ):
            raise ValueError("La opción debe ser un número entre 0 y 3.")

        # Evitar seleccionar nuevamente una opción bloqueada.
        if indice in self._opciones_bloqueadas:
            raise ValueError("Esta opción ya fue bloqueada.")

        # Evitar contabilizar varias veces una misma pregunta.
        if self._respondida:
            return self._resultado_actual.copy()

        pregunta = self.pregunta_actual()
        acertada = pregunta.es_correcta(indice)

        # Primera oportunidad protegida por el escudo.
        if self._escudo_activo and not acertada:
            self._escudo_activo = False
            self._opciones_bloqueadas.add(indice)

            return {
                "correcta": False,
                "opcion_correcta": None,
                "segunda_oportunidad": True
            }

        # La respuesta ya se evalúa definitivamente.
        self._respondida = True

        if acertada:
            self.aciertos += 1
        else:
            self.errores += 1

        self._escudo_activo = False

        self._resultado_actual = {
            "correcta": acertada,
            "opcion_correcta": pregunta.correcta,
            "segunda_oportunidad": False
        }

        return self._resultado_actual.copy()

    def siguiente(self):
        """Avanza a la siguiente pregunta.

        No permite avanzar si la pregunta actual no ha sido evaluada.
        Al terminar la décima pregunta, marca la partida como terminada.
        """

        if self.terminada:
            raise ValueError("La partida ya ha terminado.")

        if not self._respondida:
            raise ValueError(
                "Debes responder la pregunta actual antes de continuar."
            )

        if self.numero_actual == len(self.preguntas):
            self.terminada = True
            return None

        # Avanzar a la siguiente pregunta.
        self.numero_actual += 1

        # Reiniciar el estado de la pregunta.
        self._respondida = False
        self._resultado_actual = None
        self._opciones_bloqueadas.clear()
        self._escudo_activo = False

        return self.pregunta_actual()

    def usar_comodin(self, tipo):
        """Activa uno de los tres comodines disponibles.

        Tipos:
            escudo: concede una segunda oportunidad.
            pista_texto: devuelve la pista textual.
            pista_visual: devuelve la ruta de la imagen.
        """

        if self.terminada:
            raise ValueError("La partida ya ha terminado.")

        if self._respondida:
            raise ValueError(
                "No puedes utilizar comodines después de responder."
            )

        if tipo not in TIPOS_COMODINES:
            raise ValueError("El tipo de comodín no es válido.")

        if not self.comodines_disponibles[tipo]:
            raise ValueError("Este comodín ya fue utilizado.")

        pregunta = self.pregunta_actual()

        # Consumir el comodín correspondiente.
        self.comodines_disponibles[tipo] = False

        if tipo == "escudo":
            self._escudo_activo = True

            return {
                "activo": True
            }

        if tipo == "pista_texto":
            return {
                "pista": pregunta.pista_texto
            }

        if tipo == "pista_visual":
            return {
                "imagen": pregunta.pista_imagen
            }
